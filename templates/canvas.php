<?php
/**
 * Webgrade Canvas: a blank page Webgrade controls from top to bottom.
 * Used for the "Canvas" and "Canvas + Webgrade header & footer" layouts, and for editing headers/footers.
 * Override by copying to yourtheme/webgrade/canvas.php.
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class( 'wgb-canvas-page' ); ?>>
<?php wp_body_open(); ?>
<?php echo WGPB_Frontend::render_part( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped with wp_kses() inside render_part(). ?>
<main id="main" class="wgb-template-main">
	<?php
	while ( have_posts() ) :
		the_post();
		the_content();
	endwhile;
	?>
</main>
<?php echo WGPB_Frontend::render_part( 'footer' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped with wp_kses() inside render_part(). ?>
<?php wp_footer(); ?>
</body>
</html>
