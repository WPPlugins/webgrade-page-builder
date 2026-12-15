<?php
/**
 * Webgrade Full width: the theme's header and footer, with Webgrade owning the full content width.
 * Works with classic themes (header.php/footer.php) and block themes (header/footer template parts).
 * Override by copying to yourtheme/webgrade/full-width.php.
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

if ( function_exists( 'wp_is_block_theme' ) && wp_is_block_theme() ) {
	// Block themes: render the template parts first so their styles are enqueued before wp_head().
	$wgpb_header = do_blocks( '<!-- wp:template-part {"slug":"header","tagName":"header"} /-->' );
	ob_start();
	while ( have_posts() ) {
		the_post();
		the_content();
	}
	$wgpb_content = ob_get_clean();
	$wgpb_footer  = do_blocks( '<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->' );
	?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class( 'wgb-full-width-page' ); ?>>
<?php wp_body_open(); ?>
<div class="wp-site-blocks">
	<?php echo $wgpb_header; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
	<main id="main" class="wgb-full-width-main"><?php echo $wgpb_content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></main>
	<?php echo $wgpb_footer; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
</div>
<?php wp_footer(); ?>
</body>
</html>
	<?php
	return;
}

get_header();
?>
<main id="main" class="wgb-full-width-main">
	<?php
	while ( have_posts() ) :
		the_post();
		the_content();
	endwhile;
	?>
</main>
<?php
get_footer();
