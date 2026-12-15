<?php
/**
 * Duplicate pages, posts and Webgrade templates: from the list ("Duplicate" link and bulk action),
 * from the post editor's admin bar, and from the builder's own menu.
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

/**
 * Duplicating.
 */
class WGPB_Duplicate {

	/**
	 * Meta that belongs to the original only.
	 *
	 * @var string[]
	 */
	const SKIP_META = array( '_edit_lock', '_edit_last', '_wp_old_slug', '_wp_old_date', '_wgt_demo', '_wgpb_revisions', '_wp_trash_meta_status', '_wp_trash_meta_time', '_wp_desired_post_slug' );

	/**
	 * Hooks.
	 */
	public static function init() {
		add_filter( 'post_row_actions', array( __CLASS__, 'row_action' ), 11, 2 );
		add_filter( 'page_row_actions', array( __CLASS__, 'row_action' ), 11, 2 );
		add_action( 'admin_post_wgpb_duplicate', array( __CLASS__, 'handle' ) );
		add_action( 'admin_bar_menu', array( __CLASS__, 'admin_bar' ), 91 );
		add_action( 'admin_notices', array( __CLASS__, 'notice' ) );
		add_action( 'admin_init', array( __CLASS__, 'bulk_hooks' ) );
	}

	/**
	 * Can the current user duplicate this post?
	 *
	 * @param WP_Post|int $post Post.
	 * @return bool
	 */
	public static function can( $post ) {
		$post = get_post( $post );
		if ( ! $post || 'trash' === $post->post_status || ! WGPB_Data::is_enabled_type( $post->post_type ) ) {
			return false;
		}
		$type = get_post_type_object( $post->post_type );
		return $type && current_user_can( 'edit_post', $post->ID ) && current_user_can( $type->cap->edit_posts );
	}

	/**
	 * Link that makes a copy.
	 *
	 * @param int    $id   Post ID.
	 * @param string $then 'list' or 'builder'.
	 * @return string
	 */
	public static function url( $id, $then = 'list' ) {
		// A plain URL (not HTML-encoded), so it works in links, redirects and the builder's script alike.
		return add_query_arg(
			array(
				'action'   => 'wgpb_duplicate',
				'post'     => (int) $id,
				'then'     => $then,
				'_wpnonce' => wp_create_nonce( 'wgpb_duplicate_' . (int) $id ),
			),
			admin_url( 'admin-post.php' )
		);
	}

	/**
	 * "Duplicate" under the title in the list.
	 *
	 * @param array   $actions Actions.
	 * @param WP_Post $post    Post.
	 * @return array
	 */
	public static function row_action( $actions, $post ) {
		if ( self::can( $post ) ) {
			$actions['wgpb_duplicate'] = '<a href="' . esc_url( self::url( $post->ID ) ) . '" aria-label="' . esc_attr( sprintf( /* translators: %s: title */ __( 'Duplicate “%s”', 'webgrade-page-builder' ), get_the_title( $post ) ) ) . '">' . esc_html__( 'Duplicate', 'webgrade-page-builder' ) . '</a>';
		}
		return $actions;
	}

	/**
	 * "Duplicate" in the admin bar while editing or viewing a single page.
	 *
	 * @param WP_Admin_Bar $bar Admin bar.
	 */
	public static function admin_bar( $bar ) {
		$id = 0;
		if ( is_admin() ) {
			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended
			if ( $screen && 'post' === $screen->base && isset( $_GET['post'] ) ) {
				$id = (int) $_GET['post']; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			}
		} elseif ( is_singular() ) {
			$id = (int) get_queried_object_id();
		}
		if ( ! $id || ! self::can( $id ) ) {
			return;
		}
		$bar->add_node(
			array(
				'id'    => 'wgpb-duplicate',
				'title' => __( 'Duplicate', 'webgrade-page-builder' ),
				'href'  => self::url( $id ),
			)
		);
	}

	/**
	 * Make the copy.
	 */
	public static function handle() {
		$id = isset( $_GET['post'] ) ? absint( $_GET['post'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		check_admin_referer( 'wgpb_duplicate_' . $id );
		if ( ! self::can( $id ) ) {
			wp_die( esc_html__( 'You can’t duplicate that.', 'webgrade-page-builder' ), '', array( 'response' => 403 ) );
		}
		$new = self::copy( $id );
		if ( is_wp_error( $new ) ) {
			wp_die( esc_html( $new->get_error_message() ) );
		}
		$then = isset( $_GET['then'] ) ? sanitize_key( $_GET['then'] ) : 'list'; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( 'builder' === $then ) {
			wp_safe_redirect( WGPB_Data::edit_url( $new ) );
			exit;
		}
		$type = get_post_type( $new );
		$list = 'post' === $type ? admin_url( 'edit.php' ) : admin_url( 'edit.php?post_type=' . $type );
		wp_safe_redirect( add_query_arg( 'wgpb_duplicated', $new, $list ) );
		exit;
	}

	/**
	 * Copy a post with its builder layout, settings, categories and featured image.
	 * The copy is a draft, so nothing new appears on the site until you publish it.
	 *
	 * @param int $id Original.
	 * @return int|WP_Error New post ID.
	 */
	public static function copy( $id ) {
		$src = get_post( $id );
		if ( ! $src ) {
			return new WP_Error( 'wgpb_missing', __( 'That page no longer exists.', 'webgrade-page-builder' ) );
		}
		$new = wp_insert_post(
			wp_slash(
				array(
					'post_type'      => $src->post_type,
					'post_status'    => 'draft',
					/* translators: %s: original title */
					'post_title'     => sprintf( __( '%s (copy)', 'webgrade-page-builder' ), $src->post_title ),
					'post_content'   => $src->post_content,
					'post_excerpt'   => $src->post_excerpt,
					'post_parent'    => $src->post_parent,
					'menu_order'     => $src->menu_order,
					'post_password'  => $src->post_password,
					'comment_status' => $src->comment_status,
					'ping_status'    => $src->ping_status,
					'post_author'    => get_current_user_id(),
				)
			),
			true
		);
		if ( is_wp_error( $new ) ) {
			return $new;
		}
		foreach ( get_post_meta( $id ) as $key => $values ) {
			if ( in_array( $key, self::SKIP_META, true ) ) {
				continue;
			}
			foreach ( $values as $v ) {
				add_post_meta( $new, $key, wp_slash( maybe_unserialize( $v ) ) );
			}
		}
		foreach ( get_object_taxonomies( $src->post_type ) as $tax ) {
			$terms = wp_get_object_terms( $id, $tax, array( 'fields' => 'ids' ) );
			if ( ! is_wp_error( $terms ) && $terms ) {
				wp_set_object_terms( $new, $terms, $tax );
			}
		}
		do_action( 'wgpb_duplicated', $new, $id );
		return (int) $new;
	}

	/**
	 * Bulk action on every list the builder is switched on for.
	 */
	public static function bulk_hooks() {
		foreach ( WGPB_Data::post_types() as $type ) {
			add_filter( 'bulk_actions-edit-' . $type, array( __CLASS__, 'bulk_option' ) );
			add_filter( 'handle_bulk_actions-edit-' . $type, array( __CLASS__, 'bulk_run' ), 10, 3 );
		}
	}

	/**
	 * Add "Duplicate" to Bulk actions.
	 *
	 * @param array $actions Actions.
	 * @return array
	 */
	public static function bulk_option( $actions ) {
		$actions['wgpb_duplicate'] = __( 'Duplicate', 'webgrade-page-builder' );
		return $actions;
	}

	/**
	 * Run the bulk action.
	 *
	 * @param string $back   Redirect URL.
	 * @param string $action Action.
	 * @param int[]  $ids    Selected posts.
	 * @return string
	 */
	public static function bulk_run( $back, $action, $ids ) {
		if ( 'wgpb_duplicate' !== $action ) {
			return $back;
		}
		$n = 0;
		foreach ( (array) $ids as $id ) {
			if ( self::can( $id ) && ! is_wp_error( self::copy( $id ) ) ) {
				++$n;
			}
		}
		return add_query_arg( 'wgpb_duplicated_n', $n, remove_query_arg( 'wgpb_duplicated', $back ) );
	}

	/**
	 * Confirmation after duplicating.
	 */
	public static function notice() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended
		if ( isset( $_GET['wgpb_duplicated'] ) ) {
			$id = absint( $_GET['wgpb_duplicated'] );
			if ( $id && get_post( $id ) && current_user_can( 'edit_post', $id ) ) {
				$links = '<a href="' . esc_url( WGPB_Data::edit_url( $id ) ) . '">' . esc_html__( 'Edit with Webgrade', 'webgrade-page-builder' ) . '</a> · <a href="' . esc_url( get_edit_post_link( $id ) ) . '">' . esc_html__( 'Edit title and settings', 'webgrade-page-builder' ) . '</a>';
				/* translators: %s: new title */
				echo '<div class="notice notice-success is-dismissible"><p>' . sprintf( esc_html__( 'Copy created as a draft: %s.', 'webgrade-page-builder' ), '<strong>' . esc_html( get_the_title( $id ) ) . '</strong>' ) . ' ' . $links . '</p></div>'; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			}
		}
		if ( isset( $_GET['wgpb_duplicated_n'] ) ) {
			$n = absint( $_GET['wgpb_duplicated_n'] );
			/* translators: %d: number of copies */
			echo '<div class="notice notice-success is-dismissible"><p>' . esc_html( sprintf( _n( '%d copy created as a draft.', '%d copies created as drafts.', $n, 'webgrade-page-builder' ), $n ) ) . '</p></div>';
		}
		// phpcs:enable
	}
}
