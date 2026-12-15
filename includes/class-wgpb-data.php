<?php
/**
 * Storage, options, post types and sanitising helpers.
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

/**
 * Data layer for Webgrade Page Builder.
 */
class WGPB_Data {

	const META_DATA   = '_wgpb_data';
	const META_HTML   = '_wgpb_html';
	const META_CSS    = '_wgpb_css';
	const META_LAYOUT = '_wgpb_layout';
	const META_REVS   = '_wgpb_revisions';
	const META_SAVED  = '_wgpb_saved';
	const CPT         = 'wgpb_template';
	const MAX_REVS    = 10;

	/**
	 * Hook everything up.
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'register_post_type' ) );
	}

	/**
	 * Set default options on activation.
	 */
	public static function activate() {
		add_option( 'wgpb_post_types', array( 'page', 'post' ) );
		add_option( 'wgpb_hf_scope', 'pages' );
		add_option( 'wgpb_sync_static', 1 );
		add_option( 'wgpb_library', array(), '', false );
		self::register_post_type();
	}

	/**
	 * Headers & footers designed with Webgrade live in a private post type.
	 */
	public static function register_post_type() {
		$parent = sanitize_key( (string) apply_filters( 'wgpb_menu_parent', '' ) ); // Same as WGPB_Admin::parent(), which only loads in the dashboard.
		register_post_type(
			self::CPT,
			array(
				'labels'              => array(
					'name'          => __( 'Webgrade Templates', 'webgrade-page-builder' ),
					'singular_name' => __( 'Webgrade Template', 'webgrade-page-builder' ),
					'add_new_item'  => __( 'Add Webgrade Template', 'webgrade-page-builder' ),
					'edit_item'     => __( 'Edit Webgrade Template', 'webgrade-page-builder' ),
					'menu_name'     => $parent ? __( 'Headers & footers', 'webgrade-page-builder' ) : __( 'Webgrade Templates', 'webgrade-page-builder' ),
				),
				'public'              => false,
				'publicly_queryable'  => true,
				'exclude_from_search' => true,
				'show_ui'             => true,
				'show_in_menu'        => $parent ? $parent : 'webgrade-page-builder',
				'show_in_nav_menus'   => false,
				'show_in_rest'        => false,
				'has_archive'         => false,
				'rewrite'             => false,
				'query_var'           => self::CPT,
				'supports'            => array( 'title' ),
				'capability_type'     => 'page',
				'map_meta_cap'        => true,
			)
		);
	}

	/**
	 * Post types Webgrade is allowed to edit.
	 *
	 * @return string[]
	 */
	public static function post_types() {
		$types   = (array) get_option( 'wgpb_post_types', array( 'page', 'post' ) );
		$types[] = self::CPT;
		return array_values( array_unique( (array) apply_filters( 'wgpb_post_types', $types ) ) );
	}

	/**
	 * Whether the current user may open the builder on a post (the site can narrow this to some roles).
	 *
	 * @param int $post_id Post ID.
	 * @return bool
	 */
	public static function user_can_build( $post_id ) {
		return current_user_can( 'edit_post', $post_id ) && (bool) apply_filters( 'wgpb_user_can_build', true, $post_id );
	}

	/**
	 * Whether a post type can be built with Webgrade.
	 *
	 * @param string $type Post type.
	 * @return bool
	 */
	public static function is_enabled_type( $type ) {
		return in_array( $type, self::post_types(), true );
	}

	/**
	 * Decoded layout data for a post, or null.
	 *
	 * @param int $post_id Post ID.
	 * @return array|null
	 */
	public static function get_data( $post_id ) {
		$raw = get_post_meta( $post_id, self::META_DATA, true );
		if ( ! $raw ) {
			return null;
		}
		$data = json_decode( $raw, true );
		return is_array( $data ) && isset( $data['rows'] ) && is_array( $data['rows'] ) ? $data : null;
	}

	/**
	 * Whether a post has a published Webgrade layout.
	 *
	 * @param int $post_id Post ID.
	 * @return bool
	 */
	public static function has_layout( $post_id ) {
		if ( ! $post_id || ! self::is_enabled_type( get_post_type( $post_id ) ) ) {
			return false;
		}
		return '' !== (string) get_post_meta( $post_id, self::META_HTML, true );
	}

	/**
	 * Available page layouts.
	 *
	 * @return array
	 */
	public static function layouts() {
		return array(
			'theme'     => array( __( 'Theme default', 'webgrade-page-builder' ), __( 'Your theme’s header, footer and content area. Safest choice for blog posts.', 'webgrade-page-builder' ) ),
			'full'      => array( __( 'Full width', 'webgrade-page-builder' ), __( 'Theme header and footer, but no sidebar or boxed content, so rows can run edge to edge.', 'webgrade-page-builder' ) ),
			'canvas'    => array( __( 'Canvas (blank page)', 'webgrade-page-builder' ), __( 'A blank page. You design everything.', 'webgrade-page-builder' ) ),
			'canvas_hf' => array( __( 'Canvas with site header & footer', 'webgrade-page-builder' ), __( 'A blank page wrapped in the header and footer you designed in Webgrade.', 'webgrade-page-builder' ) ),
		);
	}

	/**
	 * Page layout for a post.
	 *
	 * @param int $post_id Post ID.
	 * @return string
	 */
	public static function get_layout( $post_id ) {
		if ( self::CPT === get_post_type( $post_id ) ) {
			return 'canvas';
		}
		$layout = (string) get_post_meta( $post_id, self::META_LAYOUT, true );
		return array_key_exists( $layout, self::layouts() ) ? $layout : 'theme';
	}

	/**
	 * ID of the site-wide header or footer template (0 if none).
	 *
	 * @param string $type header|footer.
	 * @return int
	 */
	public static function template_id( $type ) {
		$id   = (int) get_option( 'wgpb_' . $type . '_id', 0 );
		$post = $id ? get_post( $id ) : null;
		return ( $post && self::CPT === $post->post_type && 'trash' !== $post->post_status ) ? $id : 0;
	}

	/**
	 * Create (or return) the site header/footer template.
	 *
	 * @param string $type header|footer.
	 * @return int
	 */
	public static function ensure_template( $type ) {
		$existing = self::template_id( $type );
		if ( $existing ) {
			return $existing;
		}
		$id = wp_insert_post(
			array(
				'post_type'   => self::CPT,
				'post_status' => 'private',
				'post_title'  => 'header' === $type ? __( 'Site header', 'webgrade-page-builder' ) : __( 'Site footer', 'webgrade-page-builder' ),
				'post_name'   => 'webgrade-site-' . $type,
			)
		);
		if ( $id && ! is_wp_error( $id ) ) {
			update_post_meta( $id, '_wgpb_template_type', $type );
			update_option( 'wgpb_' . $type . '_id', $id );
			return (int) $id;
		}
		return 0;
	}

	/**
	 * Header/footer scope: "pages" (only Canvas + header/footer pages) or "site" (replace the theme's everywhere).
	 *
	 * @return string
	 */
	public static function hf_scope() {
		return 'site' === get_option( 'wgpb_hf_scope', 'pages' ) ? 'site' : 'pages';
	}

	/**
	 * Frontend URL that opens the builder for a post.
	 *
	 * @param int|WP_Post $post Post.
	 * @return string
	 */
	public static function edit_url( $post ) {
		$post = get_post( $post );
		if ( ! $post ) {
			return '';
		}
		$url = in_array( $post->post_status, array( 'publish', 'private' ), true ) ? get_permalink( $post ) : get_preview_post_link( $post );
		return add_query_arg( 'webgrade-edit', '1', $url );
	}

	/**
	 * Where "Exit" goes.
	 *
	 * @param int|WP_Post $post Post.
	 * @return string
	 */
	public static function view_url( $post ) {
		$post = get_post( $post );
		if ( ! $post ) {
			return home_url( '/' );
		}
		if ( self::CPT === $post->post_type ) {
			return (string) apply_filters( 'wgpb_template_exit_url', admin_url( 'admin.php?page=webgrade-page-builder' ), $post );
		}
		return in_array( $post->post_status, array( 'publish', 'private' ), true ) ? get_permalink( $post ) : get_preview_post_link( $post );
	}

	/**
	 * Revisions formatted for the editor.
	 *
	 * @param int $post_id Post ID.
	 * @return array
	 */
	public static function revisions( $post_id ) {
		$revs = get_post_meta( $post_id, self::META_REVS, true );
		return is_array( $revs ) ? array_values( $revs ) : array();
	}

	/**
	 * Who may change My Blocks. The library is shared by the whole site, so only people who can edit
	 * everyone's content (Editors and Administrators) can add, replace or delete blocks in it.
	 *
	 * @return bool
	 */
	public static function can_manage_library() {
		return current_user_can( apply_filters( 'wgpb_library_capability', 'edit_others_posts' ) );
	}

	/**
	 * Allowed HTML for users without unfiltered_html.
	 *
	 * @return array
	 */
	public static function allowed_html() {
		static $tags = null;
		if ( null !== $tags ) {
			return $tags;
		}
		$tags   = wp_kses_allowed_html( 'post' );
		$common = array(
			'class'       => true,
			'id'          => true,
			'aria-hidden' => true,
			'aria-label'  => true,
			'role'        => true,
		);
		foreach ( array( 'section', 'header', 'footer', 'nav', 'article', 'aside', 'main', 'figure', 'figcaption', 'span', 'div', 'i', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p' ) as $t ) {
			$tags[ $t ] = array_merge( isset( $tags[ $t ] ) ? $tags[ $t ] : array(), $common );
		}
		$tags['svg'] = array_merge(
			$common,
			array(
				'viewbox'         => true,
				'width'           => true,
				'height'          => true,
				'fill'            => true,
				'stroke'          => true,
				'stroke-width'    => true,
				'stroke-linecap'  => true,
				'stroke-linejoin' => true,
				'xmlns'           => true,
				'focusable'       => true,
			)
		);
		$shapes = array(
			'path'     => array( 'd' ),
			'polyline' => array( 'points' ),
			'polygon'  => array( 'points' ),
			'line'     => array( 'x1', 'y1', 'x2', 'y2' ),
			'circle'   => array( 'cx', 'cy', 'r' ),
			'rect'     => array( 'x', 'y', 'width', 'height', 'rx', 'ry' ),
		);
		foreach ( $shapes as $t => $attrs ) {
			$a = array(
				'fill'   => true,
				'stroke' => true,
			);
			foreach ( $attrs as $x ) {
				$a[ $x ] = true;
			}
			$tags[ $t ] = $a;
		}
		$tags['iframe']  = array(
			'src'             => true,
			'title'           => true,
			'loading'         => true,
			'allow'           => true,
			'allowfullscreen' => true,
			'width'           => true,
			'height'          => true,
		);
		$tags['video']   = array(
			'src'         => true,
			'controls'    => true,
			'playsinline' => true,
			'preload'     => true,
			'poster'      => true,
			'muted'       => true,
			'loop'        => true,
		);
		$tags['details'] = array(
			'open'  => true,
			'class' => true,
		);
		$tags['summary'] = array( 'class' => true );
		$tags['button']  = array_merge( isset( $tags['button'] ) ? $tags['button'] : array(), $common, array( 'type' => true, 'aria-expanded' => true, 'aria-controls' => true, 'aria-label' => true ) );
		$tags['ul']      = array_merge( isset( $tags['ul'] ) ? $tags['ul'] : array(), $common );
		$tags['li']      = array_merge( isset( $tags['li'] ) ? $tags['li'] : array(), $common );
		$tags            = apply_filters( 'wgpb_allowed_html', $tags );
		return $tags;
	}

	/**
	 * HTML allowed on the live page, used to escape layouts as they are printed.
	 * The builder's own markup, plus what an HTML module may hold: links, images with responsive sizes,
	 * simple forms and embeds. Scripts and styles are never printed; add those with a shortcode or a plugin.
	 *
	 * @return array
	 */
	public static function output_html() {
		static $tags = null;
		if ( null !== $tags ) {
			return $tags;
		}
		$tags  = self::allowed_html();
		$extra = array(
			'img'            => array( 'src', 'srcset', 'sizes', 'alt', 'width', 'height', 'loading', 'decoding', 'fetchpriority' ),
			'a'              => array( 'href', 'target', 'rel', 'download', 'hreflang' ),
			'iframe'         => array( 'referrerpolicy', 'frameborder', 'scrolling', 'name' ),
			'video'          => array( 'width', 'height', 'autoplay' ),
			'source'         => array( 'src', 'srcset', 'sizes', 'type', 'media', 'width', 'height' ),
			'picture'        => array(),
			'time'           => array( 'datetime' ),
			'form'           => array( 'action', 'method', 'name', 'target', 'novalidate' ),
			'input'          => array( 'type', 'name', 'value', 'placeholder', 'required', 'checked', 'disabled', 'min', 'max', 'step', 'pattern', 'autocomplete', 'size', 'maxlength' ),
			'select'         => array( 'name', 'required', 'multiple', 'disabled' ),
			'option'         => array( 'value', 'selected', 'disabled' ),
			'optgroup'       => array( 'label' ),
			'textarea'       => array( 'name', 'rows', 'cols', 'placeholder', 'required', 'maxlength' ),
			'label'          => array( 'for' ),
			'fieldset'       => array(),
			'legend'         => array(),
			'g'              => array( 'fill', 'stroke', 'transform', 'opacity' ),
			'defs'           => array(),
			'lineargradient' => array( 'x1', 'y1', 'x2', 'y2', 'gradientunits', 'gradienttransform' ),
			'radialgradient' => array( 'cx', 'cy', 'r', 'fx', 'fy', 'gradientunits' ),
			'stop'           => array( 'offset', 'stop-color', 'stop-opacity' ),
			'ellipse'        => array( 'cx', 'cy', 'rx', 'ry', 'fill', 'stroke' ),
			'title'          => array(),
		);
		foreach ( $extra as $t => $attrs ) {
			$tags[ $t ] = array_merge( isset( $tags[ $t ] ) ? $tags[ $t ] : array(), array_fill_keys( $attrs, true ) );
		}
		// SVG shapes also keep their stroke and fill details.
		$svg_attrs = array( 'fill-rule', 'clip-rule', 'fill-opacity', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-opacity', 'transform', 'opacity', 'vector-effect' );
		foreach ( array( 'svg', 'path', 'polyline', 'polygon', 'line', 'circle', 'rect', 'ellipse', 'g' ) as $t ) {
			$tags[ $t ] = array_merge( $tags[ $t ], array_fill_keys( $svg_attrs, true ) );
		}
		// Every element may carry the builder's classes, ids, inline styles, ARIA labels and data-* settings.
		foreach ( $tags as $t => $attrs ) {
			$tags[ $t ] = array_merge(
				is_array( $attrs ) ? $attrs : array(),
				array(
					'class'       => true,
					'id'          => true,
					'style'       => true,
					'title'       => true,
					'role'        => true,
					'aria-hidden' => true,
					'aria-label'  => true,
					'tabindex'    => true,
					'data-*'      => true,
				)
			);
		}
		$tags = apply_filters( 'wgpb_output_html', $tags );
		return $tags;
	}

	/**
	 * Escape a layout for printing on the live page.
	 *
	 * @param string $html Layout HTML.
	 * @return string
	 */
	public static function esc_layout( $html ) {
		// Style blocks (from the HTML module) are kept as style blocks: their CSS can't hold any markup.
		// Without this, the filter below would drop the tags and print the CSS on the page as text.
		$keep = array();
		$html = preg_replace_callback(
			'#<style\b[^>]*>(.*?)</style\s*>#is',
			function ( $m ) use ( &$keep ) {
				$key          = 'wgpbstyle' . count( $keep ) . 'x' . wp_rand( 100000, 999999 );
				$keep[ $key ] = '<style>' . wp_strip_all_tags( $m[1] ) . '</style>';
				return $key;
			},
			(string) $html
		);
		// Inline styles keep the CSS the builder writes (colours as rgb(), shadows, gaps, grids and so on), which WordPress's
		// own list would otherwise drop. Only for this check, and only CSS functions that can't load anything.
		add_filter( 'safe_style_css', array( __CLASS__, 'style_props' ) );
		add_filter( 'safecss_filter_attr_allow_css', array( __CLASS__, 'style_value_ok' ), 10, 2 );
		$html = wp_kses( (string) $html, self::output_html() );
		remove_filter( 'safe_style_css', array( __CLASS__, 'style_props' ) );
		remove_filter( 'safecss_filter_attr_allow_css', array( __CLASS__, 'style_value_ok' ), 10 );
		return $keep ? strtr( $html, $keep ) : $html;
	}

	/**
	 * CSS properties a layout may use in its inline styles.
	 *
	 * @param string[] $props Properties WordPress allows.
	 * @return string[]
	 */
	public static function style_props( $props ) {
		return array_merge(
			(array) $props,
			array( 'box-shadow', 'text-shadow', 'opacity', 'position', 'top', 'right', 'bottom', 'left', 'inset', 'z-index', 'transform', 'transform-origin', 'transition', 'gap', 'row-gap', 'column-gap', 'flex', 'flex-grow', 'flex-shrink', 'flex-basis', 'flex-flow', 'order', 'align-items', 'align-self', 'align-content', 'justify-content', 'justify-items', 'justify-self', 'place-items', 'place-content', 'place-self', 'grid-area', 'grid-column', 'grid-row', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end', 'grid-auto-flow', 'grid-auto-rows', 'grid-auto-columns', 'aspect-ratio', 'object-fit', 'object-position', 'white-space', 'word-break', 'overflow-wrap', 'hyphens', 'text-overflow', 'overflow-x', 'overflow-y', 'visibility', 'pointer-events', 'cursor', 'filter', 'backdrop-filter', 'mix-blend-mode', 'isolation', 'outline', 'outline-offset', 'scroll-margin-top', 'list-style', 'list-style-type', 'font-variant-numeric', 'text-wrap', 'inline-size', 'block-size', 'max-inline-size', 'min-inline-size' )
		);
	}

	/**
	 * Allow a style value whose only brackets are safe CSS functions, such as rgb() or calc().
	 *
	 * @param bool   $ok   WordPress's own answer.
	 * @param string $test The value, with url() and gradients already checked and taken out.
	 * @return bool
	 */
	public static function style_value_ok( $ok, $test ) {
		if ( $ok ) {
			return true;
		}
		if ( preg_match( '/url\s*\(|expression|javascript|behavior|@import|\\\\/i', $test ) ) {
			return false;
		}
		$fn   = '(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix|calc|min|max|clamp|var|env|translate[xyz3d]*|rotate[xyz3d]*|scale[xyz3d]*|skew[xy]?|matrix(?:3d)?|perspective|cubic-bezier|steps|blur|brightness|contrast|drop-shadow|grayscale|saturate|sepia|hue-rotate|invert|minmax|repeat|fit-content)';
		$prev = '';
		while ( $prev !== $test ) { // Innermost first, so functions inside functions are taken out too.
			$prev = $test;
			$test = preg_replace( '/\b' . $fn . '\(\s*[^()]*\)/i', '', $test );
		}
		return 0 === preg_match( '%[\\(&=}]|/\*%', $test );
	}

	/**
	 * Sanitise rendered HTML for users who can't post unfiltered HTML.
	 *
	 * @param string $html HTML.
	 * @return string
	 */
	public static function sanitize_html( $html ) {
		$html = (string) $html;
		if ( current_user_can( 'unfiltered_html' ) ) {
			return $html;
		}
		$html = wp_kses( $html, self::allowed_html() );
		// Only allow embeds from trusted video hosts.
		return preg_replace_callback(
			'#<iframe\b[^>]*>.*?</iframe>#is',
			function ( $m ) {
				return preg_match( '#\ssrc=["\']https://(www\.youtube-nocookie\.com/|www\.youtube\.com/|player\.vimeo\.com/|www\.google\.com/maps)#i', $m[0] ) ? $m[0] : '';
			},
			$html
		);
	}

	/**
	 * Clean icons saved with a layout: SVG shapes only.
	 *
	 * @param mixed $icons Name => SVG markup.
	 * @return array
	 */
	public static function sanitize_icons( $icons ) {
		$out = array();
		if ( ! is_array( $icons ) ) {
			return $out;
		}
		$allowed = array(
			'svg'  => array( 'x' => true, 'y' => true, 'width' => true, 'height' => true, 'viewbox' => true ),
			'g'    => array( 'fill' => true, 'stroke' => true ),
			'path' => array( 'd' => true, 'fill' => true, 'stroke' => true, 'transform' => true ),
		);
		foreach ( array_slice( $icons, 0, 200, true ) as $k => $v ) {
			if ( ! is_string( $k ) || ! preg_match( '/^[a-z][\w-]*$/i', $k ) || ! is_string( $v ) || strlen( $v ) > 20000 ) {
				continue;
			}
			$clean = wp_kses( $v, $allowed );
			if ( '' !== trim( $clean ) ) {
				$out[ $k ] = $clean;
			}
		}
		return $out;
	}

	/**
	 * Sanitise layout CSS. It can never break out of its <style> tag.
	 *
	 * @param string $css CSS.
	 * @return string
	 */
	public static function sanitize_css( $css ) {
		$css = str_replace( '<', '', (string) $css );
		if ( ! current_user_can( 'unfiltered_html' ) ) {
			$css = preg_replace( '#(expression\s*\(|javascript:|behavior\s*:|@import)#i', '', $css );
		}
		return $css;
	}

	/**
	 * Recursively sanitise layout data.
	 *
	 * @param mixed $value Value.
	 * @return mixed
	 */
	public static function sanitize_rows( $value ) {
		$trusted = current_user_can( 'unfiltered_html' );
		if ( is_array( $value ) ) {
			$out = array();
			foreach ( $value as $k => $v ) {
				if ( ! $trusted && is_string( $k ) && in_array( $k, array( 'code', 'customCss' ), true ) ) {
					continue;
				}
				$out[ is_string( $k ) ? preg_replace( '/[^\w\-]/', '', $k ) : (int) $k ] = self::sanitize_rows( $v );
			}
			return $out;
		}
		if ( is_string( $value ) ) {
			return $trusted ? $value : wp_kses( $value, self::allowed_html() );
		}
		if ( is_bool( $value ) || is_int( $value ) || is_float( $value ) || is_null( $value ) ) {
			return $value;
		}
		return '';
	}
}
