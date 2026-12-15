<?php
/**
 * A one-off request for a review on WordPress.org.
 *
 * Shown only to administrators, only once the builder has been used to save at least one page, and only after two
 * weeks. It appears on the Dashboard, the Plugins screen and the Pages list, never inside the editor. Each person
 * can leave a review, ask to be reminded in a month (once), or say no for good. Nothing is offered in return.
 *
 * @package WebgradePageBuilder
 */

defined( 'ABSPATH' ) || exit;

/**
 * Review request.
 */
class WGPB_Review {

	const WAIT  = 14; // Days after the first use before asking.
	const LATER = 30; // Days for "Maybe later".
	const URL   = 'https://wordpress.org/support/plugin/webgrade-page-builder/reviews/#new-post';

	/**
	 * Hooks.
	 */
	public static function init() {
		add_action( 'admin_init', array( __CLASS__, 'remember_start' ) );
		add_action( 'admin_notices', array( __CLASS__, 'notice' ) );
		add_action( 'admin_post_wgpb_review', array( __CLASS__, 'answer' ) );
	}

	/**
	 * When the builder was first used on this site.
	 */
	public static function remember_start() {
		if ( ! get_option( 'wgpb_first_used' ) && self::pages_built() > 0 ) {
			update_option( 'wgpb_first_used', time(), false );
		}
	}

	/**
	 * How many pages have a saved Webgrade layout.
	 *
	 * @return int
	 */
	private static function pages_built() {
		$q = new WP_Query(
			array(
				'post_type'      => 'any',
				'post_status'    => array( 'publish', 'draft', 'private', 'pending', 'future' ),
				'posts_per_page' => 1,
				'fields'         => 'ids',
				'no_found_rows'  => true,
				'meta_query'     => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- one small query, only on a few admin screens.
					array(
						'key'     => WGPB_Data::META_HTML,
						'value'   => '',
						'compare' => '!=',
					),
				),
			)
		);
		return count( $q->posts );
	}

	/**
	 * Whether to ask this person now.
	 *
	 * @return bool
	 */
	private static function due() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return false;
		}
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( ! $screen || ! in_array( $screen->id, array( 'dashboard', 'plugins', 'edit-page' ), true ) ) {
			return false;
		}
		$first = (int) get_option( 'wgpb_first_used' );
		if ( ! $first || time() - $first < self::WAIT * DAY_IN_SECONDS ) {
			return false;
		}
		$state = get_user_meta( get_current_user_id(), 'wgpb_review', true );
		if ( 'done' === $state || 'never' === $state ) {
			return false;
		}
		if ( is_numeric( $state ) && time() < (int) $state ) {
			return false;
		}
		return true;
	}

	/**
	 * The notice.
	 */
	public static function notice() {
		if ( ! self::due() ) {
			return;
		}
		$link = function ( $answer ) {
			return wp_nonce_url( add_query_arg( array( 'action' => 'wgpb_review', 'answer' => $answer ), admin_url( 'admin-post.php' ) ), 'wgpb_review' );
		};
		$state = get_user_meta( get_current_user_id(), 'wgpb_review', true );
		?>
		<div class="notice notice-info">
			<p><strong><?php esc_html_e( 'Finding Webgrade Page Builder useful?', 'webgrade-page-builder' ); ?></strong>
			<?php esc_html_e( 'It’s a new plugin, so an honest review on WordPress.org makes a real difference to whether other people find it. If something isn’t right, the support forum is the place to tell us, and we’ll fix it.', 'webgrade-page-builder' ); ?></p>
			<p>
				<a class="button button-primary" href="<?php echo esc_url( $link( 'review' ) ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Leave a review', 'webgrade-page-builder' ); ?></a>
				<?php if ( ! is_numeric( $state ) ) : ?>
					<a class="button" href="<?php echo esc_url( $link( 'later' ) ); ?>"><?php esc_html_e( 'Maybe later', 'webgrade-page-builder' ); ?></a>
				<?php endif; ?>
				<a class="button-link" style="margin-left:8px" href="<?php echo esc_url( $link( 'never' ) ); ?>"><?php esc_html_e( 'Don’t ask again', 'webgrade-page-builder' ); ?></a>
			</p>
		</div>
		<?php
	}

	/**
	 * Remember the answer.
	 */
	public static function answer() {
		if ( ! current_user_can( 'manage_options' ) || ! check_admin_referer( 'wgpb_review' ) ) {
			wp_die( esc_html__( 'Sorry, you can’t do that.', 'webgrade-page-builder' ) );
		}
		$answer = isset( $_GET['answer'] ) ? sanitize_key( $_GET['answer'] ) : '';
		$user   = get_current_user_id();
		if ( 'review' === $answer ) {
			update_user_meta( $user, 'wgpb_review', 'done' );
			wp_redirect( self::URL ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- WordPress.org review form.
			exit;
		}
		if ( 'later' === $answer ) {
			update_user_meta( $user, 'wgpb_review', time() + self::LATER * DAY_IN_SECONDS );
		} else {
			update_user_meta( $user, 'wgpb_review', 'never' );
		}
		wp_safe_redirect( wp_get_referer() ? wp_get_referer() : admin_url() );
		exit;
	}
}
