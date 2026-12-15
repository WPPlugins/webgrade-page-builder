<?php
/**
 * Frontend: rendering, page templates, site-wide header/footer, editor boot.
 *
 * Works with any theme:
 *  - "Theme default" renders through the_content inside the theme's own template.
 *  - "Full width" / "Canvas" use Webgrade's own templates, so the theme's layout can't box the page in.
 *  - Site-wide headers/footers replace the theme's via get_header/get_footer (classic themes)
 *    or the header/footer template parts (block themes).
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

/**
 * Frontend integration.
 */
class WGPB_Frontend {

	/** @var bool Builder is open on this request. */
	public static $editing = false;

	/** @var int Post being viewed/edited. */
	public static $post_id = 0;

	/** @var bool wpautop was removed for our content and must be restored. */
	private static $restore_autop = false;

	/** @var bool Guards against replacing the same post's content twice. */
	private static $rendering = false;

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'wp', array( __CLASS__, 'detect' ) );
		add_action( 'template_redirect', array( __CLASS__, 'template_redirect' ) );
		add_filter( 'template_include', array( __CLASS__, 'template_include' ), 999 );
		add_filter( 'the_content', array( __CLASS__, 'the_content' ), 1 );
		add_filter( 'the_content', array( __CLASS__, 'restore_autop' ), PHP_INT_MAX );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue' ), 20 );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'layout_css' ), 999 ); // Last, so the layout wins over theme styles as before.
		add_action( 'wp_head', array( __CLASS__, 'head' ), 2 );
		add_filter( 'body_class', array( __CLASS__, 'body_class' ) );
		add_action( 'get_header', array( __CLASS__, 'replace_theme_header' ), 999 );
		add_action( 'get_footer', array( __CLASS__, 'replace_theme_footer' ), 999 );
		add_filter( 'render_block', array( __CLASS__, 'replace_template_part' ), 10, 2 );
	}

	/**
	 * Work out whether this request is a Webgrade page and/or opens the builder.
	 */
	public static function detect() {
		if ( is_admin() || ! is_singular() ) {
			return;
		}
		self::$post_id = (int) get_queried_object_id();
		if ( isset( $_GET['webgrade-edit'] ) // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			&& WGPB_Data::is_enabled_type( get_post_type( self::$post_id ) )
			&& WGPB_Data::user_can_build( self::$post_id ) ) {
			self::$editing = true;
			add_filter( 'show_admin_bar', '__return_false' );
		}
	}

	/**
	 * Private templates are for editors only; the builder page must never be cached.
	 */
	public static function template_redirect() {
		if ( is_singular( WGPB_Data::CPT ) && ! current_user_can( 'edit_post', get_queried_object_id() ) ) {
			global $wp_query;
			$wp_query->set_404();
			status_header( 404 );
			nocache_headers();
			return;
		}
		if ( self::$editing ) {
			nocache_headers();
			if ( ! defined( 'DONOTCACHEPAGE' ) ) {
				define( 'DONOTCACHEPAGE', true ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- the shared signal page caches understand.
			}
		}
	}

	/**
	 * Does the current request render a Webgrade layout?
	 *
	 * @return bool
	 */
	public static function is_wgpb_page() {
		return self::$post_id && ( self::$editing || WGPB_Data::has_layout( self::$post_id ) );
	}

	/**
	 * Current page layout.
	 *
	 * @return string
	 */
	public static function layout() {
		return self::$post_id ? WGPB_Data::get_layout( self::$post_id ) : 'theme';
	}

	/**
	 * Swap in Webgrade's own templates for Full width / Canvas layouts.
	 *
	 * @param string $template Template path.
	 * @return string
	 */
	public static function template_include( $template ) {
		if ( ! self::$post_id || ! is_singular() ) {
			return $template;
		}
		if ( is_singular( WGPB_Data::CPT ) ) {
			return self::locate( 'canvas.php' );
		}
		if ( ! self::is_wgpb_page() ) {
			return $template;
		}
		switch ( self::layout() ) {
			case 'canvas':
			case 'canvas_hf':
				return self::locate( 'canvas.php' );
			case 'full':
				return self::locate( 'full-width.php' );
		}
		return $template;
	}

	/**
	 * Themes can override Webgrade templates by adding /webgrade/{file} to the theme.
	 *
	 * @param string $file File name.
	 * @return string
	 */
	public static function locate( $file ) {
		$theme = locate_template( array( 'webgrade/' . $file ) );
		return $theme ? $theme : WGPB_DIR . 'templates/' . $file;
	}

	/**
	 * Replace the main post's content with the Webgrade layout (or the editor mount point).
	 *
	 * @param string $content Content.
	 * @return string
	 */
	public static function the_content( $content ) {
		if ( self::$rendering || ! self::$post_id || ! is_singular() || doing_filter( 'get_the_excerpt' ) ) {
			return $content;
		}
		if ( (int) get_the_ID() !== self::$post_id || ! in_the_loop() || post_password_required( self::$post_id ) ) {
			return $content;
		}
		if ( ! self::is_wgpb_page() ) {
			return $content;
		}
		// Our markup is final HTML: stop wpautop from adding stray <p> and <br>.
		if ( false !== has_filter( 'the_content', 'wpautop' ) ) {
			remove_filter( 'the_content', 'wpautop' );
			remove_filter( 'the_content', 'shortcode_unautop' );
			self::$restore_autop = true;
		}
		if ( self::$editing ) {
			return '<div id="wgb-root" class="wgb-layout alignfull" data-post="' . esc_attr( self::$post_id ) . '"></div>';
		}
		$html = self::images( (string) get_post_meta( self::$post_id, WGPB_Data::META_HTML, true ) );
		return '<div class="wgb-layout wgb-post-' . esc_attr( self::$post_id ) . ' alignfull">' . WGPB_Data::esc_layout( $html ) . '</div>';
	}

	/**
	 * Make the layout's images phone-friendly: the right size for the screen (srcset),
	 * width and height so nothing jumps, and the hero at the top fetched first instead of lazily.
	 *
	 * @param string $html Layout HTML.
	 * @return string
	 */
	public static function images( $html ) {
		if ( false === stripos( $html, '<img' ) || ! apply_filters( 'wgpb_optimise_images', true ) ) {
			return $html;
		}
		$uploads = wp_get_upload_dir();
		$base    = preg_replace( '#^https?:#', '', $uploads['baseurl'] );
		// Everything before the second row counts as the top of the page.
		$second = 0;
		if ( preg_match_all( '#<section\b[^>]*\bclass="wgb-row\b#', $html, $rows, PREG_OFFSET_CAPTURE ) && count( $rows[0] ) > 1 ) {
			$second = $rows[0][1][1];
		}
		$first = true;
		return preg_replace_callback(
			'#<img\b[^>]*>#i',
			function ( $m ) use ( $base, $second, &$first ) {
				$tag = $m[0][0];
				$pos = $m[0][1];
				$top = $second && $pos < $second;
				if ( ! preg_match( '#\bsrc="([^"]+)"#', $tag, $src ) ) {
					return $tag;
				}
				$url = $src[1];
				$id  = 0;
				if ( false !== strpos( $url, $base ) && false === strpos( $tag, 'srcset=' ) ) {
					$id = self::attachment_id( $url );
				}
				if ( $id ) {
					$meta = wp_get_attachment_metadata( $id );
					if ( is_array( $meta ) && ! empty( $meta['width'] ) ) {
						if ( false === strpos( $tag, ' width=' ) ) {
							$tag = str_replace( '<img ', '<img width="' . (int) $meta['width'] . '" height="' . (int) $meta['height'] . '" ', $tag );
						}
						$set = wp_calculate_image_srcset( array( (int) $meta['width'], (int) $meta['height'] ), $url, $meta, $id );
						if ( $set ) {
							$sizes = $top ? '(max-width: 767px) 100vw, 60vw' : 'auto, (max-width: 767px) 100vw, 60vw';
							$tag   = str_replace( '<img ', '<img srcset="' . esc_attr( $set ) . '" sizes="' . esc_attr( $sizes ) . '" ', $tag );
						}
					}
				}
				if ( $top ) {
					$tag = preg_replace( '#\sloading="[a-z]*"#', '', $tag );
					$tag = str_replace( '<img ', '<img loading="eager" ', $tag );
					if ( $first && false === strpos( $tag, 'fetchpriority=' ) ) {
						$tag   = str_replace( '<img ', '<img fetchpriority="high" ', $tag );
						$first = false;
					}
				}
				return $tag;
			},
			$html,
			-1,
			$count,
			PREG_OFFSET_CAPTURE
		);
	}

	/**
	 * Attachment ID for an uploads address (remembered for the request).
	 *
	 * @param string $url Image address.
	 * @return int
	 */
	private static function attachment_id( $url ) {
		static $ids = array();
		$clean = preg_replace( '#\.webp$#', '', strtok( $url, '?' ) );
		if ( ! isset( $ids[ $clean ] ) ) {
			$id = attachment_url_to_postid( $clean );
			if ( ! $id ) {
				// A resized copy such as photo-768x512.jpg belongs to photo.jpg.
				$id = attachment_url_to_postid( preg_replace( '#-\d+x\d+(\.[a-z0-9]+)$#i', '$1', $clean ) );
			}
			$ids[ $clean ] = (int) $id;
		}
		return $ids[ $clean ];
	}

	/**
	 * Put wpautop back for any other content rendered later on the page.
	 *
	 * @param string $content Content.
	 * @return string
	 */
	public static function restore_autop( $content ) {
		if ( self::$restore_autop ) {
			self::$restore_autop = false;
			add_filter( 'the_content', 'wpautop' );
			add_filter( 'the_content', 'shortcode_unautop' );
		}
		return $content;
	}

	/**
	 * Which Webgrade header/footer parts render on this request?
	 *
	 * @return array e.g. array( 'header' => 12, 'footer' => 13 )
	 */
	public static function active_parts() {
		static $parts = null;
		if ( null !== $parts ) {
			return $parts;
		}
		$parts = array();
		if ( is_admin() || is_singular( WGPB_Data::CPT ) || is_feed() || is_embed() ) {
			return $parts;
		}
		$layout = self::is_wgpb_page() ? self::layout() : 'theme';
		if ( self::theme_handles_parts() ) {
			/**
			 * A theme that manages its own Webgrade headers and footers says which apply to this request.
			 *
			 * @param array  $parts  Empty array; return array( 'header' => ID, 'footer' => ID ).
			 * @param string $layout Page layout.
			 */
			$parts = array_filter( array_map( 'absint', (array) apply_filters( 'wgpb_active_parts', array(), $layout ) ) );
			return $parts;
		}
		if ( 'canvas' === $layout ) {
			return $parts; // A blank canvas is blank.
		}
		if ( 'site' !== WGPB_Data::hf_scope() && 'canvas_hf' !== $layout ) {
			return $parts;
		}
		foreach ( array( 'header', 'footer' ) as $type ) {
			$id = WGPB_Data::template_id( $type );
			if ( $id && WGPB_Data::has_layout( $id ) ) {
				$parts[ $type ] = $id;
			}
		}
		return $parts;
	}

	/**
	 * Does the active theme place Webgrade headers and footers itself?
	 *
	 * @return bool
	 */
	public static function theme_handles_parts() {
		return (bool) apply_filters( 'wgpb_theme_handles_parts', false );
	}

	/**
	 * Rendered header or footer part.
	 *
	 * @param string $type header|footer.
	 * @return string
	 */
	public static function render_part( $type ) {
		$parts = self::active_parts();
		if ( empty( $parts[ $type ] ) ) {
			return '';
		}
		$html = WGPB_Data::esc_layout( (string) get_post_meta( $parts[ $type ], WGPB_Data::META_HTML, true ) );
		// Shortcodes are expanded after escaping, as WordPress does for post content; their output is theirs.
		return '<div class="wgb-layout wgb-part wgb-part-' . esc_attr( $type ) . '">' . do_shortcode( $html ) . '</div>';
	}

	/**
	 * Classic themes: replace header.php with the Webgrade header (the theme's is loaded into a discarded buffer
	 * so its opening wrappers stay balanced with footer.php).
	 *
	 * @param string|null $name Header name.
	 */
	public static function replace_theme_header( $name ) {
		if ( self::theme_handles_parts() || empty( self::active_parts()['header'] ) || wp_is_block_theme() ) {
			return;
		}
		require self::locate( 'header.php' );
		$templates = $name ? array( "header-{$name}.php", 'header.php' ) : array( 'header.php' );
		remove_all_actions( 'wp_head' );
		remove_all_actions( 'wp_body_open' );
		ob_start();
		locate_template( $templates, true, false );
		ob_end_clean();
	}

	/**
	 * Classic themes: replace footer.php with the Webgrade footer.
	 *
	 * @param string|null $name Footer name.
	 */
	public static function replace_theme_footer( $name ) {
		if ( self::theme_handles_parts() || empty( self::active_parts()['footer'] ) || wp_is_block_theme() ) {
			return;
		}
		require self::locate( 'footer.php' );
		$templates = $name ? array( "footer-{$name}.php", 'footer.php' ) : array( 'footer.php' );
		remove_all_actions( 'wp_footer' );
		ob_start();
		locate_template( $templates, true, false );
		ob_end_clean();
	}

	/**
	 * Block themes: replace the header/footer template parts.
	 *
	 * @param string $html  Block HTML.
	 * @param array  $block Parsed block.
	 * @return string
	 */
	public static function replace_template_part( $html, $block ) {
		if ( empty( $block['blockName'] ) || 'core/template-part' !== $block['blockName'] ) {
			return $html;
		}
		$slug = isset( $block['attrs']['slug'] ) ? (string) $block['attrs']['slug'] : '';
		$area = isset( $block['attrs']['area'] ) ? (string) $block['attrs']['area'] : '';
		$tag  = isset( $block['attrs']['tagName'] ) ? (string) $block['attrs']['tagName'] : '';
		foreach ( array( 'header', 'footer' ) as $type ) {
			if ( $area === $type || $tag === $type || false !== strpos( $slug, $type ) ) {
				$part = self::render_part( $type );
				return '' !== $part ? $part : $html;
			}
		}
		return $html;
	}

	/**
	 * Styles & scripts.
	 */
	public static function enqueue() {
		$parts = self::active_parts();
		if ( ! self::is_wgpb_page() && empty( $parts ) && ! is_singular( WGPB_Data::CPT ) ) {
			return;
		}
		wp_enqueue_style( 'wgpb-frontend', WGPB_URL . 'assets/frontend.css', array(), WGPB_VERSION );

		if ( ! self::$editing ) {
			wp_enqueue_script( 'wgpb-frontend', WGPB_URL . 'assets/frontend.js', array(), WGPB_VERSION, true );
			do_action( 'wgpb_enqueue_frontend' );
			return;
		}
		do_action( 'wgpb_enqueue_frontend' );

		wp_enqueue_media();
		wp_enqueue_style( 'wgpb-editor', WGPB_URL . 'assets/editor.css', array( 'wgpb-frontend' ), WGPB_VERSION );
		wp_enqueue_script( 'wgpb-editor', WGPB_URL . 'assets/editor.js', array(), WGPB_VERSION, true );

		$id          = self::$post_id;
		$post        = get_post( $id );
		$is_template = WGPB_Data::CPT === $post->post_type;
		$data        = WGPB_Data::get_data( $id );
		$initial     = '';
		if ( ! $data && ! $is_template ) {
			$raw = (string) $post->post_content;
			if ( false === strpos( $raw, '<!-- webgrade:static -->' ) && '' !== trim( $raw ) ) {
				$initial = has_blocks( $raw ) ? do_blocks( $raw ) : wpautop( $raw );
			}
		}
		$header_id = WGPB_Data::template_id( 'header' );
		$footer_id = WGPB_Data::template_id( 'footer' );
		$create    = wp_nonce_url( admin_url( 'admin-post.php?action=wgpb_create_template&type=%s' ), 'wgpb_create_template' );
		$config    = array(
			'mode'          => 'wp',
			'postId'        => $id,
			'title'         => get_the_title( $id ),
			'data'          => $data,
			'revisions'     => WGPB_Data::revisions( $id ),
			'library'       => array_values( (array) get_option( 'wgpb_library', array() ) ),
			'savedAt'       => (int) get_post_meta( $id, WGPB_Data::META_SAVED, true ),
			'exitUrl'       => WGPB_Data::view_url( $post ),
			'restUrl'       => esc_url_raw( rest_url( 'webgrade/v1/save/' . $id ) ),
			'libraryUrl'    => WGPB_Data::can_manage_library() ? esc_url_raw( rest_url( 'webgrade/v1/library' ) ) : '',
			'nonce'         => wp_create_nonce( 'wp_rest' ),
			'assetsUrl'     => WGPB_URL . 'assets/',
			'initialHtml'   => $initial,
			'layout'        => WGPB_Data::get_layout( $id ),
			'isTemplate'    => $is_template,
			'templateType'  => $is_template ? (string) get_post_meta( $id, '_wgpb_template_type', true ) : '',
			'headerEditUrl' => $header_id ? WGPB_Data::edit_url( $header_id ) : str_replace( '%s', 'header', $create ),
			'footerEditUrl' => $footer_id ? WGPB_Data::edit_url( $footer_id ) : str_replace( '%s', 'footer', $create ),
			'pro'           => WGPB_Admin::is_pro(),
			'proUrl'        => WGPB_PRO_URL,
			'duplicateUrl'  => WGPB_Duplicate::can( $id ) ? WGPB_Duplicate::url( $id, 'builder' ) : '',
			'pageOptions'   => $is_template ? array() : array_values( (array) apply_filters( 'wgpb_page_options', array(), $id ) ),
		);
		$config = apply_filters( 'wgpb_editor_config', $config, $id );
		wp_add_inline_script( 'wgpb-editor', 'window.WebgradeConfig = ' . wp_json_encode( $config ) . ';', 'before' );
		do_action( 'wgpb_enqueue_editor', $id );
	}

	/**
	 * The layout's own CSS (and the site header and footer's), added after the theme's stylesheets.
	 * On the live site, a tiny script hides entrance-animated elements before the first paint and
	 * shows everything anyway if the runtime never loads.
	 */
	public static function layout_css() {
		if ( ! wp_style_is( 'wgpb-frontend', 'enqueued' ) ) {
			return;
		}
		$css = '';
		foreach ( self::active_parts() as $id ) {
			$css .= (string) get_post_meta( $id, WGPB_Data::META_CSS, true ) . "\n";
		}
		if ( self::is_wgpb_page() && ! self::$editing ) {
			$page = (string) get_post_meta( self::$post_id, WGPB_Data::META_CSS, true );
			$css .= $page . self::phone_backgrounds( $page, self::first_row_class() )[0];
		}
		if ( '' !== trim( $css ) ) {
			wp_register_style( 'wgpb-layout', false, array( 'wgpb-frontend' ), WGPB_VERSION );
			wp_enqueue_style( 'wgpb-layout' );
			wp_add_inline_style( 'wgpb-layout', str_replace( '<', '', $css ) );
		}
		if ( ! self::$editing ) {
			wp_register_script( 'wgpb-reveal', false, array(), WGPB_VERSION, false );
			wp_enqueue_script( 'wgpb-reveal' );
			wp_add_inline_script( 'wgpb-reveal', "document.documentElement.classList.add('wgb-anim-on');setTimeout(function(){if(!window.WebgradeReady){document.documentElement.classList.remove('wgb-anim-on');}},3000);" );
		}
	}

	/**
	 * Class of the page's first row, whose background photo is fetched first.
	 *
	 * @return string
	 */
	private static function first_row_class() {
		return preg_match( '#<section\b[^>]*\bclass="wgb-row (wgbe-[\w-]+)#', (string) get_post_meta( self::$post_id, WGPB_Data::META_HTML, true ), $fm ) ? $fm[1] : '';
	}

	/**
	 * Early in the head: preload the top photo, and say which builder made the page.
	 */
	public static function head() {
		if ( self::$editing || ! ( self::is_wgpb_page() || self::active_parts() ) ) {
			return;
		}
		if ( self::is_wgpb_page() ) {
			$preload = self::phone_backgrounds( (string) get_post_meta( self::$post_id, WGPB_Data::META_CSS, true ), self::first_row_class() )[1];
			echo $preload; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- link tags built with esc_url().
		}
		if ( apply_filters( 'wgpb_generator', true ) ) {
			echo '<meta name="generator" content="Webgrade Page Builder - https://webgrade.co.uk/page-builder/">' . "\n";
		}
	}

	/**
	 * Background photos at a phone-friendly size, and the top row's photo fetched first.
	 *
	 * @param string $css   Layout CSS.
	 * @param string $first Class of the first row.
	 * @return array { extra CSS, preload tags }
	 */
	private static function phone_backgrounds( $css, $first ) {
		$extra   = '';
		$preload = '';
		if ( false === strpos( $css, 'background-image:url(' ) || ! apply_filters( 'wgpb_optimise_images', true ) ) {
			return array( '', '' );
		}
		$base = preg_replace( '#^https?:#', '', wp_get_upload_dir()['baseurl'] );
		if ( ! preg_match_all( '#([^{}@]+)\{[^{}]*?background-image:url\(["\']?([^"\')]+)["\']?\)#', $css, $all, PREG_SET_ORDER ) ) {
			return array( '', '' );
		}
		foreach ( $all as $m ) {
			$sel = trim( $m[1] );
			$url = $m[2];
			if ( false === strpos( $url, $base ) ) {
				continue;
			}
			$id = self::attachment_id( $url );
			if ( ! $id ) {
				continue;
			}
			$small = wp_get_attachment_image_src( $id, 'medium_large' );
			$small = $small && ! empty( $small[1] ) && $small[1] >= 600 ? $small[0] : '';
			if ( $small && false !== strpos( $url, '.webp' ) && false === strpos( $small, '.webp' ) ) {
				$small .= '.webp'; // Follow a WebP swap already made on the full-size address.
			}
			if ( $small && $small !== $url ) {
				$extra .= '@media (max-width:767px){' . $sel . '{background-image:url("' . esc_url( $small ) . '")}}';
			}
			if ( $first && '.' . $first === $sel ) {
				if ( $small && $small !== $url ) {
					$preload .= '<link rel="preload" as="image" href="' . esc_url( $small ) . '" media="(max-width: 767px)" fetchpriority="high">' . "\n";
					$preload .= '<link rel="preload" as="image" href="' . esc_url( $url ) . '" media="(min-width: 768px)" fetchpriority="high">' . "\n";
				} else {
					$preload .= '<link rel="preload" as="image" href="' . esc_url( $url ) . '" fetchpriority="high">' . "\n";
				}
			}
		}
		return array( $extra, $preload );
	}

	/**
	 * Body classes.
	 *
	 * @param array $classes Classes.
	 * @return array
	 */
	public static function body_class( $classes ) {
		if ( self::is_wgpb_page() ) {
			$classes[] = 'wgb-page';
			$classes[] = 'wgb-layout-' . self::layout();
		}
		if ( self::$editing ) {
			$classes[] = 'wgb-editing';
		}
		return $classes;
	}
}
