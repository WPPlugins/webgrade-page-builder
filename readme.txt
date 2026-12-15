=== Webgrade Page Builder – Drag and Drop Website & Landing Page Builder ===
Contributors: webgradecouk
Tags: page builder, website builder, drag and drop, landing page, frontend editor
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.5.12
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Drag and drop page builder that edits right on the live page. Build landing pages and whole websites with any theme. No code needed.

== Description ==

Webgrade Page Builder lets you design a page where your visitors will see it. Open a page, click **Edit with Webgrade**, and drag, type and resize right on the page.

Want to try it before installing? Click **Live Preview** at the top of this page: a test site opens in your browser with the editor ready, so you can start from a ready-made landing page or a blank page.

= What you can do =

* Drag modules onto the page and drag rows into a new order.
* Click any heading, paragraph or button label and type over it.
* Pull the edge between two columns to resize them.
* Set spacing, type and alignment separately for computers, tablets and phones.
* Use the Canvas layout for landing pages that leave the theme out entirely.
* Design one header and footer and use it across the whole site, on classic and block themes.
* A Grid panel on every row: columns for computers, tablets and phones, gutter size and column alignment, one click each.
* A row menu with copy and paste, copy and paste style, move up and down, show or hide per device, export and import.
* Undo up to 150 steps, go back to any of the last ten saves, and copy and paste between pages.
* Save rows and modules to your library and use them again on other pages.

= Eighteen modules =

Heading, Text, Button, Image, Divider, Spacer, Video, Gallery, Map, Icon Box (with over 2,000 icons), Icon List, Accordion, Counter, Social Icons, Star Rating, Alert Box, Subrow and HTML / Code.

= Fast pages =

* Images get the right size for each screen, with width and height set so nothing jumps while the page loads.
* The photo at the top of a page loads first; the rest wait until they're scrolled into view.
* Phones get smaller copies of background photos.
* The top of the page never waits for scripts or entrance animations before it shows.

= Your content stays yours =

Every save also writes plain HTML into the post, so your words and images stay in place even if you switch the plugin off.

= Webgrade Page Builder Pro =

Pro adds Slider & Carousel, Contact Form, Tabs, Before & After, Image Hotspots, Flip Box, Progress Bars, Animated Heading, Pricing Table and Countdown modules, a tool that brings pages across from another page builder, dashboard updates and priority support. [Find out about Pro](https://webgrade.co.uk/page-builder/pro/).

The free plugin is complete on its own: nothing in it is locked or time-limited.

== Installation ==

1. In your dashboard, go to Plugins > Add New, search for "Webgrade Page Builder", then install and activate it.
2. Open any page and click **Edit with Webgrade** in the toolbar.
3. Drag a module onto the page, make your changes and click **Save**.

== Frequently Asked Questions ==

= Does it work with my theme? =

It should. It works inside classic and block themes. For pages where the theme gets in the way, choose the Full width or Canvas layout. It works especially well with the Webgrade Trades theme, which shares its colours and fonts with the builder.

= What happens if I deactivate it? =

Your pages keep their text and images, because each save also writes clean HTML into the post content.

= Does it slow my site down? =

No. Pages are saved as finished HTML and CSS, so nothing is worked out while a visitor waits. The front end adds one small stylesheet and one small script, and only on pages built with it.

= Can I use it on a client's site? =

Yes. It's free for any number of sites.

= Can I add a script in the HTML / Code module? =

The HTML / Code module is for words, links, pictures, forms and embeds such as a video or a map. For safety, script and style tags are taken out when the page is shown. To add a widget that needs a script, use the shortcode its plugin gives you (shortcodes work in the module), or add the script with a plugin made for that.

= Who can change My Blocks? =

My Blocks are shared by the whole site, so only Editors and Administrators can add, rename or delete them. Anyone who can build pages can insert them.

= Where is the source code? =

Everything in the plugin is the readable source. Nothing is minified, compiled or built, so you can read and change any file as it is.

== External services ==

The plugin itself doesn't contact any outside service. Some modules show content from other sites only when you add it:

* **Video module:** a YouTube or Vimeo video you add is played from YouTube (youtube-nocookie.com, i.ytimg.com for the preview picture) or Vimeo (player.vimeo.com). The visitor's browser connects to them when the video is shown. [YouTube terms](https://www.youtube.com/t/terms), [Google privacy policy](https://policies.google.com/privacy), [Vimeo terms](https://vimeo.com/terms), [Vimeo privacy policy](https://vimeo.com/privacy).
* **Map module:** a map you add is shown with Google Maps (www.google.com/maps). The visitor's browser connects to Google when the map is shown. [Google terms](https://policies.google.com/terms), [Google privacy policy](https://policies.google.com/privacy).
* **HTML / Code module:** an embed you paste in (for example a booking calendar in an iframe) loads from wherever that code points.
* **Social and WhatsApp links** in buttons only open those sites when a visitor clicks them.

== Screenshots ==

1. Editing on the live page: click any heading or text to change it, and drag modules in from the panel.
2. Style settings for each module, with separate values for computers, tablets and phones.
3. The icon picker, with over 2,000 icons and a search box.
4. Phone view: check and adjust the page for phones.
5. Start from a ready-made template: a landing page, a header or a footer.

== Credits ==

The icon library uses Font Awesome Free by Fonticons, Inc. (https://fontawesome.com). The icons are licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/); the full licence is in assets/icons/fa-license.txt.

== Upgrade Notice ==

= 1.5.12 =
First version in the WordPress.org plugin directory.

== Changelog ==

= 1.5.12 =
* Clearer name and description in the plugin directory, and a note about the Live Preview.
* New: two weeks after you first build a page, administrators see one short request for a review on WordPress.org, on the Dashboard, Plugins or Pages screen only. “Don’t ask again” hides it for good.

= 1.5.11 =
* Checked with WordPress 7.2.

= 1.5.10 =
* Fixed: colours, shadows, gaps and other inline styles in HTML modules were taken off the page when it showed, so designs lost their backgrounds, borders and layout.

= 1.5.9 =
* Fixed: CSS placed in an HTML module inside a style block showed on the page as text instead of styling it.

= 1.5.8 =
* Fixed: with block themes such as Twenty Twenty-Five, full-width rows on the Theme default layout stopped short of the right-hand edge of the screen.

= 1.5.7 =
* The editor stylesheet is now its own source, so the plugin no longer includes a build script.

= 1.5.6 =
* Clearer wording in the message shown after a page is brought across from another page builder.

= 1.5.5 =
* Layouts, headers and footers are now checked against a list of allowed HTML each time they're shown on the site, not only when they're saved. Script and style tags in the HTML / Code module are no longer printed; use a shortcode instead.
* Only Editors and Administrators can add, rename or delete blocks in My Blocks, which every user shares.
* The Modules panel now mentions the extra Pro modules in one line instead of showing them as tiles.
* Added the small script that builds the editor stylesheet from its source (tools/build-editor-css.php).

= 1.5.4 =
* Ready for the WordPress.org plugin directory.
* Page styles and the small script that reveals entrance animations now load the standard WordPress way, after your theme's stylesheets.
* The saving spinner on Webgrade admin screens now comes from its own script file, and its wording can be translated.

= 1.5.3 =
* New: “Reverse columns when side by side” for rows, so you can swap a photo and text round on computers, for alternating layouts. Also in the Grid pop-up on the Computer tab.
* Clearer names and help for both reverse switches.

= 1.5.2 =
* Shorter, plainer help text.

= 1.5.1 =
* HTML / Code blocks now open with a “Words, links and pictures” panel instead of the code: every heading, paragraph and button as a box to type in, each link with where it goes and a new-tab switch, and each picture with Choose from Media and alt text. The eye button shows you where it is on the page. Search the block’s words at the top. The code is still there under “Edit the HTML code”.

= 1.5.0 =
* HTML / Code blocks can now be changed right on the page: click any words to type over them, click a link or button to change where it goes (or open it in a new tab), and click a picture to swap it from the Media Library. The code is still there in the settings for fine changes.
* Page layout is now Page settings. With a theme that offers page options, such as Webgrade Trades, it also chooses this page’s header and footer, top bar, page title and the rest, while you edit.

= 1.4.6 =
* New Grid panel on every row and subrow: pick the column layout for computers, how many columns per line on tablets and phones, the gutter (none, narrow, normal or wide) and how columns line up (equal height, top, middle or bottom), each screen size on its own tab.
* New row menu (⋯): copy, paste below, copy and paste style, move up and down, show or hide on computers, tablets and phones, export, import and save to My Blocks.
* Row settings gain Columns alignment and Columns per line on tablets and phones.

= 1.4.5 =
* On phones, photos, galleries, videos, maps and sliders keep a little space at each side of the screen, even in sections with no side spacing. Add the class wgb-bleed to a row to let its photos run edge to edge.

= 1.4.4 =
* Save buttons on every Webgrade screen now show a spinning circle and “Saving…” while they work, then a “Saved” message.

= 1.4.3 =
* “Move from another builder” is now part of Webgrade Page Builder Pro, so the free plugin stays small and simple.

= 1.4.2 =
* Site checkers now show Webgrade Page Builder with its link.

= 1.4.1 =
* “Move from another builder” has clearer wording. Pages you already converted keep their notes.
* Icon library tidied up.

= 1.4.0 =
* Images get sizes to suit each screen, plus width and height so nothing jumps while the page loads.
* The photo at the top of a page is fetched first instead of waiting its turn.
* Background photos use a smaller copy on phones, and the top section’s background starts loading straight away.
* The first section of a page no longer waits for entrance animations before it shows.

= 1.3.1 =
* A calmer, simpler look on every screen: quiet greys, one accent colour, clear spacing, switches for on/off settings, and fewer words.
* Editor: quieter icons and spacing handles, and one label per selected element.

= 1.3.0 =
* Move from another builder: pages and posts built with another page builder are rebuilt with Webgrade, with the same wording, images, links, colours, spacing and layout on computers, tablets and phones. Convert one page to check it, or every page in one go. Your old layouts stay untouched, so you can start again at any time.
* Icon library: more than 1,900 icons (solid, outline and brand logos) alongside the line icons, with search. Only the icons a page uses are saved with it.
* Library icons keep their full height, like font icons, so wide ones never shrink.

= 1.2.6 =
* The media library opens on your images, sits above everything in the editor and closes as soon as you choose one: with Use image, a double-click or Esc.
* Row, column and module outlines, labels and toolbars no longer draw over the settings panel or the site's sticky header. A toolbar whose row has scrolled under the header moves down to stay in reach, and two toolbars never sit on top of each other.
* While the media library is open, keys like Delete and Backspace no longer reach the page behind it.

= 1.2.5 =
* Columns can lay their modules out side by side, with a choice of how they line up. Handy for headers: logo, menu and buttons on one line.
* A column can fit its content, leaving the rest of the row to the other columns.
* Themes can now manage Webgrade headers and footers themselves, including which pages get which one.

= 1.2.4 =
* The Webgrade logo, redrawn as a sharp vector, in the editor, the admin menu and the dashboard.

= 1.2.3 =
* Tested with WordPress 7.1.

= 1.2.2 =
* New modules start empty instead of with sample text ("Your heading goes here" and so on). While editing, each empty spot shows a grey hint with the field's name, such as Heading text or Title; the hint never appears on your site. Anything left empty isn't shown on the page at all.
* Modules already on your pages keep their text exactly as it is.
* Empty columns and drop areas are now transparent, with a grey "Drop modules here" that reads well on light and dark sections.
* The column toolbar now sits on the column's bottom edge, so it no longer covers the first line of text when you click into it.

= 1.2.1 =
* Drag to resize on the page: select a row, column or module and drag the handles on its edges. Green changes the padding, orange the top and bottom margin, purple the space between columns (row selected) or between modules (column selected), and blue a module's width or a spacer's height. A label shows the exact size as you drag.
* Hold Shift to change the opposite side too, Alt to change all four sides, and Ctrl (Cmd on a Mac) to snap to 10px. Hover a handle to see the space it controls.
* In Tablet or Mobile view, dragging only changes that screen size. Each drag can be undone on its own.

= 1.2.0 =
* New modules: Icon List (ticks or any icon, with optional links and lines between items), Social Icons (11 networks, brand or your own colours, four shapes), Star Rating (out of 5 or 10, with half stars and a caption), Alert Box (info, success, warning or urgent, optionally closable) and Map (any address, no API key needed, and by default it only loads once the visitor clicks Show map).
* 21 more icons to choose from, including phone, home, wrench, van, calendar and price tag.
* Lists in module settings can now include icons, images (with the media library), colours and numbers.
* The Modules panel lists the modules Webgrade Pro adds, with a link to find out more.

= 1.1.8 =
* New Links group in the Style tab of every module, row and column: link colour, link hover colour and underline (always, only on hover or never). Blank follows the theme. Buttons keep their own colours.

= 1.1.7 =
* Themes can now place the builder's dashboard, its Headers & footers list and Get Pro inside their own admin menu, using the wgpb_menu_parent filter. With Webgrade Trades it appears as Webgrade → Page Builder.

= 1.1.6 =
* Lists in module settings (form fields, reviews, buttons, prices and so on) can be reordered by dragging the handle on each item. The arrows still work.
* Settings inside a list item can now show only when they apply, such as the options box for a drop-down.

= 1.1.5 =
* Before & After is listed with the Webgrade Pro modules.
* Add-ons can keep a module working on existing pages while leaving it out of the Modules panel.
* On screens narrower than a laptop (an upright iPad, say), the page no longer shifts sideways while editing, and a one-time tip points to the Tablet and Mobile views.

= 1.1.4 =
* New: duplicate any page, post or template. Use the Duplicate link under the title in the Pages list, Bulk actions → Duplicate for several at once, Duplicate in the admin bar, or Duplicate this page in the builder's menu (which opens the copy straight away). Copies are drafts and keep the layout, page settings, categories and featured image.
* The light and dark switch is now called Editor colours, and lives only on the sun/moon button. It changes the builder's panels, not your website.

= 1.1.3 =
* Fixed: dragging a module or block onto the page could add it several times after using the editor for a while. Every drag and every click now adds exactly one item.
* Fixed: while typing in a text box, a press-and-drag could make the browser drop a copy of the page into that text box. The browser's own drag and drop is now switched off on the page, text boxes refuse page structure, and any copies saved by older versions are removed when the page is opened.
* A cancelled drag (for example a touch interrupted by the browser) no longer leaves the editor waiting.

= 1.1.2 =
* Fixed: after switching between the Modules, Blocks, Navigator and Settings panels, one click on a module or block could add it more than once.

= 1.1.1 =
* Tidied code comments and wording.

= 1.1.0 =
* Themes can now add their own colours and fonts to the editor, register icons, and group ready-made sections under their own headings.
* New WebgradeBuilder.render() for importers that need the same HTML and CSS a save produces.

= 1.0.0 =
* First release.
