<?php
/**
 * REST endpoints: save a layout, save the block library.
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

/**
 * REST API for Webgrade Page Builder.
 */
class WGPB_Rest {

	/**
	 * Register routes.
	 */
	public static function init() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	/**
	 * Route definitions.
	 */
	public static function routes() {
		register_rest_route(
			'webgrade/v1',
			'/save/(?P<id>\d+)',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'save' ),
				'permission_callback' => function ( $req ) {
					return WGPB_Data::user_can_build( (int) $req['id'] );
				},
			)
		);
		register_rest_route(
			'webgrade/v1',
			'/library',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'save_library' ),
				'permission_callback' => array( 'WGPB_Data', 'can_manage_library' ),
			)
		);
	}

	/**
	 * Save a page layout.
	 *
	 * @param WP_REST_Request $req Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public static function save( $req ) {
		$id   = (int) $req['id'];
		$post = get_post( $id );
		if ( ! $post || ! WGPB_Data::is_enabled_type( $post->post_type ) ) {
			return new WP_Error( 'wgpb_invalid_post', __( 'Webgrade isn’t enabled for this content type.', 'webgrade-page-builder' ), array( 'status' => 400 ) );
		}
		$p    = (array) $req->get_json_params();
		$rows = isset( $p['data']['rows'] ) && is_array( $p['data']['rows'] ) ? $p['data']['rows'] : null;
		if ( null === $rows ) {
			return new WP_Error( 'wgpb_invalid_data', __( 'The layout data was missing or malformed.', 'webgrade-page-builder' ), array( 'status' => 400 ) );
		}
		$html   = isset( $p['html'] ) ? (string) $p['html'] : '';
		$css    = isset( $p['css'] ) ? (string) $p['css'] : '';
		$layout = isset( $p['layout'] ) ? sanitize_key( $p['layout'] ) : 'theme';
		if ( strlen( $html ) > 4 * MB_IN_BYTES || strlen( $css ) > 2 * MB_IN_BYTES ) {
			return new WP_Error( 'wgpb_too_large', __( 'This page is too large to save. Try fewer embedded images.', 'webgrade-page-builder' ), array( 'status' => 413 ) );
		}

		do_action( 'wgpb_before_save', $id, $post );

		$rows = WGPB_Data::sanitize_rows( $rows );
		$html = WGPB_Data::sanitize_html( $html );
		$css  = WGPB_Data::sanitize_css( $css );

		// Keep the previous version as a revision.
		$prev = WGPB_Data::get_data( $id );
		if ( $prev && ! empty( $prev['rows'] ) ) {
			$revs = WGPB_Data::revisions( $id );
			array_unshift(
				$revs,
				array(
					't'    => (int) get_post_meta( $id, WGPB_Data::META_SAVED, true ),
					'user' => wp_get_current_user()->display_name,
					'data' => array( 'rows' => $prev['rows'] ),
				)
			);
			update_post_meta( $id, WGPB_Data::META_REVS, wp_slash( array_slice( $revs, 0, WGPB_Data::MAX_REVS ) ) );
		}

		if ( empty( $rows ) ) {
			delete_post_meta( $id, WGPB_Data::META_DATA );
			delete_post_meta( $id, WGPB_Data::META_HTML );
			delete_post_meta( $id, WGPB_Data::META_CSS );
		} else {
			$store = array(
				'v'    => 1,
				'rows' => $rows,
			);
			$icons = WGPB_Data::sanitize_icons( isset( $p['data']['icons'] ) ? $p['data']['icons'] : array() );
			if ( $icons ) {
				$store['icons'] = $icons;
			}
			$json = wp_json_encode( $store );
			if ( false === $json ) {
				return new WP_Error( 'wgpb_encode', __( 'The layout could not be encoded.', 'webgrade-page-builder' ), array( 'status' => 400 ) );
			}
			update_post_meta( $id, WGPB_Data::META_DATA, wp_slash( $json ) );
			update_post_meta( $id, WGPB_Data::META_HTML, wp_slash( $html ) );
			update_post_meta( $id, WGPB_Data::META_CSS, wp_slash( $css ) );
		}
		if ( WGPB_Data::CPT !== $post->post_type && array_key_exists( $layout, WGPB_Data::layouts() ) ) {
			update_post_meta( $id, WGPB_Data::META_LAYOUT, $layout );
		}
		update_post_meta( $id, WGPB_Data::META_SAVED, time() );

		// Page options from the theme (header, footer, top bar…). The theme checks and stores them.
		if ( WGPB_Data::CPT !== $post->post_type && isset( $p['pageOptions'] ) && is_array( $p['pageOptions'] ) ) {
			$opts = array();
			foreach ( $p['pageOptions'] as $k => $v ) {
				if ( is_scalar( $v ) ) {
					$opts[ sanitize_key( (string) $k ) ] = sanitize_text_field( (string) $v );
				}
			}
			do_action( 'wgpb_save_page_options', $id, $opts );
		}

		// Write a static copy into the post so content survives if Webgrade is ever switched off.
		$update = array( 'ID' => $id );
		if ( 'auto-draft' === $post->post_status ) {
			$update['post_status'] = 'draft';
			if ( '' === trim( $post->post_title ) ) {
				$update['post_title'] = __( 'Untitled Webgrade page', 'webgrade-page-builder' );
			}
		}
		$sync = WGPB_Data::CPT !== $post->post_type && ! empty( $rows ) && apply_filters( 'wgpb_sync_static_content', (bool) get_option( 'wgpb_sync_static', 1 ), $id );
		if ( $sync ) {
			$update['post_content'] = "<!-- wp:html -->\n<!-- webgrade:static -->" . $html . "<!-- /webgrade:static -->\n<!-- /wp:html -->";
		}
		if ( count( $update ) > 1 ) {
			wp_update_post( wp_slash( $update ) );
		}

		do_action( 'wgpb_saved', $id, $rows );

		return rest_ensure_response(
			array(
				'ok'        => true,
				'savedAt'   => time(),
				'layout'    => WGPB_Data::get_layout( $id ),
				'revisions' => WGPB_Data::revisions( $id ),
			)
		);
	}

	/**
	 * Save "My Blocks".
	 *
	 * @param WP_REST_Request $req Request.
	 * @return WP_REST_Response
	 */
	public static function save_library( $req ) {
		$p     = (array) $req->get_json_params();
		$items = isset( $p['items'] ) && is_array( $p['items'] ) ? array_slice( $p['items'], 0, 60 ) : array();
		$clean = array();
		foreach ( $items as $item ) {
			if ( empty( $item['rows'] ) || ! is_array( $item['rows'] ) ) {
				continue;
			}
			$clean[] = array(
				'id'   => sanitize_key( isset( $item['id'] ) ? $item['id'] : uniqid() ),
				'name' => sanitize_text_field( isset( $item['name'] ) ? $item['name'] : 'Block' ),
				'rows' => WGPB_Data::sanitize_rows( $item['rows'] ),
			);
		}
		update_option( 'wgpb_library', $clean, false );
		return rest_ensure_response(
			array(
				'ok'    => true,
				'count' => count( $clean ),
			)
		);
	}
}
