<?php
/**
 * Plugin Name:       Webgrade Page Builder
 * Plugin URI:        https://webgrade.co.uk/page-builder/
 * Description:       Drag and drop page builder that edits on the live page. Rows, columns, subrows and modules, with any classic or block theme. Use the Canvas layout to design whole landing pages, plus a site-wide header and footer.
 * Version:           1.5.12
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Webgrade
 * Author URI:        https://webgrade.co.uk
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       webgrade-page-builder
 *
 * @package WebgradeBuilder
 */

defined( 'ABSPATH' ) || exit;

define( 'WGPB_VERSION', '1.5.12' );
define( 'WGPB_FILE', __FILE__ );
define( 'WGPB_DIR', plugin_dir_path( __FILE__ ) );
define( 'WGPB_URL', plugin_dir_url( __FILE__ ) );
if ( ! defined( 'WGPB_PRO_URL' ) ) {
	define( 'WGPB_PRO_URL', 'https://webgrade.co.uk/page-builder/pro/' );
}

require_once WGPB_DIR . 'includes/class-wgpb-data.php';
require_once WGPB_DIR . 'includes/class-wgpb-rest.php';
require_once WGPB_DIR . 'includes/class-wgpb-frontend.php';
require_once WGPB_DIR . 'includes/class-wgpb-admin.php';
require_once WGPB_DIR . 'includes/class-wgpb-duplicate.php';
require_once WGPB_DIR . 'includes/class-wgpb-review.php';
require_once WGPB_DIR . 'includes/webgrade-ui.php';
webgrade_ui_add( WGPB_URL . 'assets/webgrade-ui.css', array( 'webgrade-page-builder', 'wgpb-pro-licence' ), array( 'wgpb_template', 'wgpb_message' ) );

WGPB_Data::init();
WGPB_Rest::init();
WGPB_Frontend::init();
WGPB_Admin::init();
WGPB_Duplicate::init();
WGPB_Review::init();

register_activation_hook( __FILE__, array( 'WGPB_Data', 'activate' ) );
