<?php
/**
 * Webgrade UI: the shared look of every Webgrade admin screen.
 *
 * Each Webgrade product ships this same file, stylesheet and script, and adds
 * its own screens. Whichever product loads first serves the stylesheet, once.
 *
 * @package Webgrade
 */

defined( 'ABSPATH' ) || exit;

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals -- "webgrade_" is the prefix shared by every Webgrade product.

if ( ! function_exists( 'webgrade_ui_add' ) ) {

	$GLOBALS['webgrade_ui'] = array(
		'url'        => '',
		'pages'      => array(),
		'post_types' => array(),
	);

	/**
	 * Register a product's screens for the Webgrade look.
	 *
	 * @param string $css_url    URL of webgrade-ui.css in the product.
	 * @param array  $pages      Admin page slugs (?page=).
	 * @param array  $post_types Post types whose lists use the look.
	 */
	function webgrade_ui_add( $css_url, $pages = array(), $post_types = array() ) {
		$ui =& $GLOBALS['webgrade_ui'];
		if ( '' === $ui['url'] ) {
			$ui['url'] = $css_url;
		}
		$ui['pages']      = array_merge( $ui['pages'], (array) $pages );
		$ui['post_types'] = array_merge( $ui['post_types'], (array) $post_types );
	}

	/**
	 * Whether the current admin screen is a Webgrade screen.
	 *
	 * @return bool
	 */
	function webgrade_ui_here() {
		$ui = $GLOBALS['webgrade_ui'];
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';
		if ( '' !== $page && in_array( $page, $ui['pages'], true ) ) {
			return true;
		}
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		return $screen && 'edit' === $screen->base && in_array( $screen->post_type, $ui['post_types'], true );
	}

	add_action(
		'admin_enqueue_scripts',
		function () {
			$ui = $GLOBALS['webgrade_ui'];
			if ( ! webgrade_ui_here() || ! $ui['url'] ) {
				return;
			}
			wp_enqueue_style( 'webgrade-ui', $ui['url'], array(), '1.1.0' );
			// Saving feedback for every Webgrade screen: a spinner on the button while it works,
			// a short confirmation once it's done, and a pointer to any box that needs fixing.
			wp_enqueue_script( 'webgrade-ui', preg_replace( '/\.css$/', '.js', $ui['url'] ), array(), '1.1.0', true );
			wp_add_inline_script(
				'webgrade-ui',
				'window.webgradeUiText = ' . wp_json_encode(
					array(
						'saving' => __( 'Saving…', 'webgrade-page-builder' ),
						'check'  => __( 'Please check the highlighted box.', 'webgrade-page-builder' ),
					)
				) . ';',
				'before'
			);
		},
		100
	);

	add_filter(
		'admin_body_class',
		function ( $classes ) {
			return webgrade_ui_here() ? $classes . ' wgui' : $classes;
		}
	);
}
