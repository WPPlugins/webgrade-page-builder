<?php
/**
 * Replaces a classic theme's header.php when a site-wide Webgrade header is active.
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
<body <?php body_class( 'wgb-has-webgrade-header' ); ?>>
<?php wp_body_open(); ?>
<?php echo WGPB_Frontend::render_part( 'header' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped with wp_kses() inside render_part(). ?>
