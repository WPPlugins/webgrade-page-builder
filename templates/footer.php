<?php
/**
 * Replaces a classic theme's footer.php when a site-wide Webgrade footer is active.
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

echo WGPB_Frontend::render_part( 'footer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped with wp_kses() inside render_part().
wp_footer();
?>
</body>
</html>
