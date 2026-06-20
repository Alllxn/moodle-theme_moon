<?php
defined('MOODLE_INTERNAL') || die();

if ($ADMIN->fulltree) {
    $settings = new theme_boost_admin_settingspage_tabs('themesettingmoon', get_string('configtitle', 'theme_moon'));
    $page = new admin_settingpage('theme_moon_general', get_string('generalsettings', 'theme_moon'));

    // Preset selector.
    $presets = [
        'default' => get_string('preset_default', 'theme_moon'),
    ];
    $setting = new admin_setting_configselect(
        'theme_moon/preset',
        get_string('preset', 'theme_moon'),
        get_string('preset_desc', 'theme_moon'),
        'default',
        $presets
    );
    $setting->set_updatedcallback('theme_reset_all_caches');
    $page->add($setting);

    // Brand colour.
    $setting = new admin_setting_configcolourpicker(
        'theme_moon/brandcolor',
        get_string('brandcolor', 'theme_moon'),
        get_string('brandcolor_desc', 'theme_moon'),
        ''
    );
    $setting->set_updatedcallback('theme_reset_all_caches');
    $page->add($setting);

    $settings->add($page);

    // SCSS tab.
    $page = new admin_settingpage('theme_moon_scss', get_string('scsstab', 'theme_moon'));

    // Pre-SCSS (variables).
    $setting = new admin_setting_configtextarea(
        'theme_moon/scsspre',
        get_string('scsspre', 'theme_moon'),
        get_string('scsspre_desc', 'theme_moon'),
        ''
    );
    $setting->set_updatedcallback('theme_reset_all_caches');
    $page->add($setting);

    // Post-SCSS (overrides).
    $setting = new admin_setting_configtextarea(
        'theme_moon/scss',
        get_string('scss', 'theme_moon'),
        get_string('scss_desc', 'theme_moon'),
        ''
    );
    $setting->set_updatedcallback('theme_reset_all_caches');
    $page->add($setting);

    $settings->add($page);
}
