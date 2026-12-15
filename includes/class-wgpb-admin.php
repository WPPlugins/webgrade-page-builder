<?php
/**
 * Admin: "Edit with Webgrade" entry points, settings, header/footer management.
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

/**
 * Admin integration.
 */
class WGPB_Admin {

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'settings' ) );
		add_action( 'admin_bar_menu', array( __CLASS__, 'admin_bar' ), 90 );
		add_filter( 'post_row_actions', array( __CLASS__, 'row_actions' ), 10, 2 );
		add_filter( 'page_row_actions', array( __CLASS__, 'row_actions' ), 10, 2 );
		add_filter( 'display_post_states', array( __CLASS__, 'post_states' ), 10, 2 );
		add_action( 'add_meta_boxes', array( __CLASS__, 'meta_box' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'admin_assets' ) );
		add_action( 'admin_post_wgpb_create_template', array( __CLASS__, 'create_template' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( WGPB_FILE ), array( __CLASS__, 'plugin_links' ) );
	}

	/**
	 * Menu a theme or add-on has asked the builder to sit under, if any. A theme can pass its own
	 * top-level menu slug through the wgpb_menu_parent filter to keep everything in one place.
	 *
	 * @return string Parent menu slug, or '' for the builder's own Webgrade menu.
	 */
	public static function parent() {
		return sanitize_key( (string) apply_filters( 'wgpb_menu_parent', '' ) );
	}

	/**
	 * Webgrade menu.
	 */
	public static function menu() {
		$parent = self::parent();
		if ( $parent ) {
			add_submenu_page( $parent, __( 'Webgrade Page Builder', 'webgrade-page-builder' ), __( 'Page Builder', 'webgrade-page-builder' ), 'edit_pages', 'webgrade-page-builder', array( __CLASS__, 'page' ) );
		} else {
			add_menu_page( __( 'Webgrade Page Builder', 'webgrade-page-builder' ), __( 'Webgrade', 'webgrade-page-builder' ), 'edit_pages', 'webgrade-page-builder', array( __CLASS__, 'page' ), self::menu_icon(), 58 );
			add_submenu_page( 'webgrade-page-builder', __( 'Webgrade Page Builder', 'webgrade-page-builder' ), __( 'Dashboard', 'webgrade-page-builder' ), 'edit_pages', 'webgrade-page-builder', array( __CLASS__, 'page' ) );
			$parent = 'webgrade-page-builder';
		}
		if ( ! self::is_pro() ) {
			add_submenu_page( $parent, __( 'Webgrade Pro', 'webgrade-page-builder' ), '<span style="color:#5aa9ec">' . esc_html__( 'Get Pro', 'webgrade-page-builder' ) . '</span>', 'edit_pages', self::pro_link( 'menu' ) );
		}
	}

	/**
	 * Whether the Pro add-on is installed and licensed.
	 *
	 * @return bool
	 */
	public static function is_pro() {
		return (bool) apply_filters( 'wgpb_is_pro', false );
	}

	/**
	 * Link to the Pro page with campaign tags.
	 *
	 * @param string $source Where the link was clicked.
	 * @return string
	 */
	public static function pro_link( $source ) {
		return add_query_arg(
			array(
				'utm_source'   => 'plugin',
				'utm_medium'   => sanitize_key( $source ),
				'utm_campaign' => 'free',
			),
			WGPB_PRO_URL
		);
	}

	/**
	 * Admin menu icon (the Webgrade mark, as a data URI so WordPress can tint it).
	 *
	 * @return string
	 */
	public static function menu_icon() {
		$svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path fill="black" fill-rule="evenodd" d="M8.86 0.04 C8.27 0.11 7.76 0.21 7.29 0.35 C4.42 1.16 2.07 3.21 0.88 5.93 C0.48 6.83 0.24 7.71 0.11 8.68 C0.01 9.48 0.01 10.38 0.11 11.16 C0.20 11.91 0.43 12.87 0.65 13.40 L0.68 13.47 L0.88 13.29 C2.20 12.11 3.56 11.10 5.04 10.21 C6.26 9.47 7.73 8.75 9.07 8.22 C9.27 8.14 9.44 8.07 9.44 8.07 C9.44 8.07 9.41 8.05 9.36 8.02 C9.13 7.90 8.50 7.80 7.35 7.70 C6.86 7.65 5.97 7.58 5.88 7.58 C5.84 7.58 5.81 7.58 5.82 7.57 C5.83 7.56 6.13 7.54 6.49 7.51 C8.12 7.39 9.07 7.26 9.34 7.12 C9.48 7.06 9.49 6.99 9.39 6.79 C9.26 6.51 8.82 5.93 8.21 5.23 L8.13 5.13 L8.23 5.21 C9.27 6.11 9.93 6.55 10.06 6.43 C10.15 6.35 10.24 5.91 10.34 5.08 C10.40 4.51 10.49 3.44 10.54 2.68 C10.55 2.52 10.57 2.39 10.57 2.39 C10.58 2.39 10.59 2.47 10.59 2.57 C10.66 3.83 10.84 5.58 10.96 6.10 C11.02 6.40 11.07 6.47 11.18 6.45 C11.42 6.41 11.86 6.10 12.95 5.18 C13.01 5.13 13.00 5.14 12.93 5.23 C12.03 6.27 11.59 6.93 11.70 7.06 C11.73 7.09 11.85 7.14 11.98 7.17 C12.38 7.27 13.74 7.42 15.11 7.52 C15.67 7.55 15.76 7.56 15.74 7.57 C15.72 7.58 15.54 7.59 15.33 7.60 C13.80 7.71 12.40 7.86 11.95 7.97 C11.80 8.01 11.69 8.07 11.68 8.11 C11.63 8.29 12.04 8.90 12.84 9.82 C12.91 9.91 12.92 9.91 12.86 9.86 C11.98 9.12 11.67 8.89 11.37 8.75 C11.19 8.66 11.12 8.65 11.07 8.70 C10.96 8.82 10.88 9.16 10.79 9.90 C10.73 10.40 10.62 11.58 10.59 12.08 C10.59 12.18 10.58 12.27 10.57 12.27 C10.57 12.27 10.55 12.14 10.54 11.99 C10.44 10.39 10.27 9.09 10.13 8.81 C10.08 8.69 10.04 8.66 9.97 8.67 C9.84 8.69 9.65 8.79 9.36 9.00 C9.21 9.10 9.17 9.14 8.99 9.36 C7.36 11.31 6.03 13.54 5.35 15.42 C5.08 16.17 4.87 17.05 4.71 18.00 L4.65 18.34 L4.69 18.37 C4.80 18.45 5.25 18.70 5.61 18.88 C6.78 19.46 7.94 19.78 9.28 19.88 C9.62 19.91 10.44 19.91 10.81 19.87 C12.58 19.73 14.27 19.12 15.71 18.11 C16.67 17.43 17.49 16.62 18.17 15.65 C19.07 14.36 19.66 12.86 19.88 11.27 C19.99 10.50 19.99 9.53 19.89 8.73 C19.63 6.61 18.71 4.65 17.26 3.11 C15.62 1.38 13.45 0.30 11.08 0.03 C10.66 -0.02 9.26 -0.01 8.86 0.04 Z"/></svg>';
		return 'data:image/svg+xml;base64,' . base64_encode( $svg ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
	}

	/**
	 * Settings.
	 */
	public static function settings() {
		register_setting(
			'wgpb_settings',
			'wgpb_post_types',
			array(
				'type'              => 'array',
				'sanitize_callback' => function ( $v ) {
					$v = array_map( 'sanitize_key', (array) $v );
					return array_values( array_filter( $v, 'post_type_exists' ) );
				},
				'default'           => array( 'page', 'post' ),
			)
		);
		register_setting(
			'wgpb_settings',
			'wgpb_hf_scope',
			array(
				'type'              => 'string',
				'sanitize_callback' => function ( $v ) {
					return 'site' === $v ? 'site' : 'pages';
				},
				'default'           => 'pages',
			)
		);
		register_setting(
			'wgpb_settings',
			'wgpb_sync_static',
			array(
				'type'              => 'integer',
				'sanitize_callback' => function ( $v ) {
					return $v ? 1 : 0;
				},
				'default'           => 1,
			)
		);
	}

	/**
	 * "Edit with Webgrade" in the admin bar.
	 *
	 * @param WP_Admin_Bar $bar Admin bar.
	 */
	public static function admin_bar( $bar ) {
		$post = null;
		if ( is_admin() ) {
			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			if ( $screen && 'post' === $screen->base && isset( $_GET['post'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				$post = get_post( (int) $_GET['post'] ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			}
		} elseif ( is_singular() ) {
			$post = get_queried_object();
		}
		if ( ! $post instanceof WP_Post || ! WGPB_Data::is_enabled_type( $post->post_type ) || ! WGPB_Data::user_can_build( $post->ID ) ) {
			return;
		}
		$bar->add_node(
			array(
				'id'    => 'webgrade-edit',
				'title' => '<span class="ab-icon" style="background:url(' . esc_attr( self::menu_icon() ) . ') center/16px no-repeat;filter:invert(1) opacity(.7);top:2px"></span>' . esc_html__( 'Edit with Webgrade', 'webgrade-page-builder' ),
				'href'  => WGPB_Data::edit_url( $post ),
			)
		);
	}

	/**
	 * Row action in post/page lists.
	 *
	 * @param array   $actions Actions.
	 * @param WP_Post $post    Post.
	 * @return array
	 */
	public static function row_actions( $actions, $post ) {
		if ( WGPB_Data::is_enabled_type( $post->post_type ) && WGPB_Data::user_can_build( $post->ID ) && 'trash' !== $post->post_status ) {
			$actions['wgpb_edit'] = '<a href="' . esc_url( WGPB_Data::edit_url( $post ) ) . '">' . esc_html__( 'Edit with Webgrade', 'webgrade-page-builder' ) . '</a>';
		}
		return $actions;
	}

	/**
	 * "Webgrade" label in post lists.
	 *
	 * @param array   $states States.
	 * @param WP_Post $post   Post.
	 * @return array
	 */
	public static function post_states( $states, $post ) {
		if ( WGPB_Data::has_layout( $post->ID ) ) {
			$states['webgrade'] = 'Webgrade';
		}
		return $states;
	}

	/**
	 * Meta box with the edit button (works in both the block and classic editor).
	 */
	public static function meta_box() {
		foreach ( WGPB_Data::post_types() as $type ) {
			add_meta_box( 'webgrade-page-builder', __( 'Webgrade Page Builder', 'webgrade-page-builder' ), array( __CLASS__, 'render_meta_box' ), $type, 'side', 'high' );
		}
	}

	/**
	 * Render meta box.
	 *
	 * @param WP_Post $post Post.
	 */
	public static function render_meta_box( $post ) {
		$layouts = WGPB_Data::layouts();
		$has     = WGPB_Data::has_layout( $post->ID );
		$new     = 'auto-draft' === $post->post_status;
		echo '<p>';
		if ( $new ) {
			esc_html_e( 'Save a draft first, then open the visual builder.', 'webgrade-page-builder' );
		} elseif ( $has ) {
			/* translators: %s: page layout name */
			printf( esc_html__( 'Built with Webgrade · Layout: %s', 'webgrade-page-builder' ), '<strong>' . esc_html( $layouts[ WGPB_Data::get_layout( $post->ID ) ][0] ) . '</strong>' );
		} else {
			esc_html_e( 'Design this page visually, right on the frontend.', 'webgrade-page-builder' );
		}
		echo '</p>';
		echo '<p><a class="button button-primary button-large webgrade-edit-btn" style="width:100%;text-align:center" href="' . esc_url( WGPB_Data::edit_url( $post ) ) . '">' . esc_html__( 'Edit with Webgrade', 'webgrade-page-builder' ) . '</a></p>';
		if ( $has ) {
			echo '<p class="description">' . esc_html__( 'The content below is a static copy Webgrade keeps in sync. Edit the page with Webgrade to change it.', 'webgrade-page-builder' ) . '</p>';
		}
	}

	/**
	 * Adds an "Edit with Webgrade" button to the block editor toolbar.
	 *
	 * @param string $hook Admin page.
	 */
	public static function admin_assets( $hook ) {
		if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
			return;
		}
		$post = get_post();
		if ( ! $post || ! WGPB_Data::is_enabled_type( $post->post_type ) ) {
			return;
		}
		wp_enqueue_script( 'wgpb-admin', WGPB_URL . 'assets/admin.js', array( 'wp-data', 'wp-dom-ready' ), WGPB_VERSION, true );
		wp_add_inline_script(
			'wgpb-admin',
			'window.WebgradeAdmin = ' . wp_json_encode(
				array(
					'editUrl' => WGPB_Data::edit_url( $post ),
					'label'   => __( 'Edit with Webgrade', 'webgrade-page-builder' ),
					'isWebgrade' => WGPB_Data::has_layout( $post->ID ),
				)
			) . ';',
			'before'
		);
	}

	/**
	 * Create the site header/footer then jump straight into the builder.
	 */
	public static function create_template() {
		check_admin_referer( 'wgpb_create_template' );
		if ( ! current_user_can( 'edit_pages' ) ) {
			wp_die( esc_html__( 'You are not allowed to do that.', 'webgrade-page-builder' ) );
		}
		$type = isset( $_GET['type'] ) && 'footer' === $_GET['type'] ? 'footer' : 'header';
		$id   = WGPB_Data::ensure_template( $type );
		wp_safe_redirect( $id ? WGPB_Data::edit_url( $id ) : admin_url( 'admin.php?page=webgrade-page-builder' ) );
		exit;
	}

	/**
	 * Plugin list link.
	 *
	 * @param array $links Links.
	 * @return array
	 */
	public static function plugin_links( $links ) {
		array_unshift( $links, '<a href="' . esc_url( admin_url( 'admin.php?page=webgrade-page-builder' ) ) . '">' . esc_html__( 'Settings', 'webgrade-page-builder' ) . '</a>' );
		return $links;
	}

	/**
	 * Dashboard page.
	 */
	public static function page() {
		$types   = get_post_types( array( 'show_ui' => true ), 'objects' );
		$enabled = (array) get_option( 'wgpb_post_types', array( 'page', 'post' ) );
		$scope   = WGPB_Data::hf_scope();
		$create  = function ( $type ) {
			return wp_nonce_url( admin_url( 'admin-post.php?action=wgpb_create_template&type=' . $type ), 'wgpb_create_template' );
		};
		?>
		<div class="wrap webgrade-admin wgui-page">
			<h1 class="wgpb-title"><?php esc_html_e( 'Page Builder', 'webgrade-page-builder' ); ?></h1>
			<p class="wgui-lead"><?php esc_html_e( 'Open any page and choose “Edit with Webgrade” to design it on the live site.', 'webgrade-page-builder' ); ?></p>

			<form method="post" action="options.php" class="wgui-card wgui-settings">
				<?php settings_fields( 'wgpb_settings' ); ?>
				<div class="wgui-set">
					<div class="wgui-set-l"><?php esc_html_e( 'Header & footer', 'webgrade-page-builder' ); ?><span><?php esc_html_e( 'Design them once, reuse them everywhere.', 'webgrade-page-builder' ); ?></span></div>
					<div class="wgui-set-r">
						<?php if ( WGPB_Frontend::theme_handles_parts() ) : ?>
							<?php $wgpb_hf_url = (string) apply_filters( 'wgpb_theme_parts_url', '' ); ?>
							<?php if ( $wgpb_hf_url ) : ?>
								<a class="button" href="<?php echo esc_url( $wgpb_hf_url ); ?>"><?php esc_html_e( 'Open Header & footer', 'webgrade-page-builder' ); ?></a>
							<?php endif; ?>
						<?php else : ?>
							<?php
							foreach ( array( 'header', 'footer' ) as $type ) :
								$id    = WGPB_Data::template_id( $type );
								$state = ! $id ? __( 'Not created yet', 'webgrade-page-builder' ) : ( WGPB_Data::has_layout( $id ) ? __( 'Ready', 'webgrade-page-builder' ) : __( 'Empty', 'webgrade-page-builder' ) );
								?>
								<div class="wgui-line">
									<span><strong><?php echo 'header' === $type ? esc_html__( 'Header', 'webgrade-page-builder' ) : esc_html__( 'Footer', 'webgrade-page-builder' ); ?></strong> <span class="wgui-tag"><?php echo esc_html( $state ); ?></span></span>
									<a class="button" href="<?php echo esc_url( $id ? WGPB_Data::edit_url( $id ) : $create( $type ) ); ?>"><?php echo $id ? esc_html__( 'Edit', 'webgrade-page-builder' ) : esc_html__( 'Create', 'webgrade-page-builder' ); ?></a>
								</div>
							<?php endforeach; ?>
							<fieldset class="wgui-choices">
								<label><input type="radio" name="wgpb_hf_scope" value="pages" <?php checked( 'pages', $scope ); ?>> <?php esc_html_e( 'Only on Canvas pages', 'webgrade-page-builder' ); ?></label>
								<label><input type="radio" name="wgpb_hf_scope" value="site" <?php checked( 'site', $scope ); ?>> <?php esc_html_e( 'Everywhere, instead of the theme’s', 'webgrade-page-builder' ); ?></label>
							</fieldset>
						<?php endif; ?>
					</div>
				</div>
				<div class="wgui-set">
					<div class="wgui-set-l"><?php esc_html_e( 'Works on', 'webgrade-page-builder' ); ?><span><?php esc_html_e( 'Where “Edit with Webgrade” appears.', 'webgrade-page-builder' ); ?></span></div>
					<div class="wgui-set-r wgui-pills">
						<?php
						foreach ( $types as $t ) :
							if ( in_array( $t->name, array( 'attachment', 'wp_block', 'wp_navigation', 'wp_template', 'wp_template_part', WGPB_Data::CPT ), true ) ) {
								continue;
							}
							?>
							<label><input type="checkbox" name="wgpb_post_types[]" value="<?php echo esc_attr( $t->name ); ?>" <?php checked( in_array( $t->name, $enabled, true ) ); ?>> <?php echo esc_html( $t->labels->name ); ?></label>
						<?php endforeach; ?>
					</div>
				</div>
				<div class="wgui-set">
					<div class="wgui-set-l"><?php esc_html_e( 'No lock-in', 'webgrade-page-builder' ); ?><span><?php esc_html_e( 'Keeps a plain copy of each page, so nothing is lost if the builder is switched off.', 'webgrade-page-builder' ); ?></span></div>
					<div class="wgui-set-r"><label class="wgui-switch"><input type="checkbox" name="wgpb_sync_static" value="1" <?php checked( (int) get_option( 'wgpb_sync_static', 1 ), 1 ); ?>> <?php esc_html_e( 'Keep a clean copy', 'webgrade-page-builder' ); ?></label></div>
				</div>
				<div class="wgui-foot"><?php submit_button( __( 'Save', 'webgrade-page-builder' ), 'primary', 'submit', false ); ?></div>
			</form>
			<?php do_action( 'wgpb_dashboard_after' ); ?>
			<?php if ( ! self::is_pro() ) : ?>
				<div class="wgui-card wgui-upsell">
					<div><h2><?php esc_html_e( 'Webgrade Pro', 'webgrade-page-builder' ); ?></h2><p><?php esc_html_e( 'Tabs, sliders, forms, pricing tables and more.', 'webgrade-page-builder' ); ?></p></div>
					<a class="button" href="<?php echo esc_url( self::pro_link( 'dashboard' ) ); ?>" target="_blank" rel="noopener"><?php esc_html_e( 'See Pro', 'webgrade-page-builder' ); ?></a>
				</div>
			<?php endif; ?>
		</div>
		<?php
	}
}
