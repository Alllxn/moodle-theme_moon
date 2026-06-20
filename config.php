<?php
defined('MOODLE_INTERNAL') || die();

require_once(__DIR__ . '/lib.php');

$THEME->name        = 'moon';
$THEME->parents     = ['boost'];
$THEME->sheets      = [];
$THEME->editor_sheets = [];
$THEME->usefallback = true;

$THEME->scss = function ($theme) {
    return theme_moon_get_main_scss_content($theme);
};

$THEME->prescsscallback   = 'theme_moon_get_pre_scss';
$THEME->extrascsscallback = 'theme_moon_get_extra_scss';

$THEME->rendererfactory  = 'theme_overridden_renderer_factory';
$THEME->yuicssmodules    = [];
$THEME->requiredblocks   = '';
$THEME->addblockposition = BLOCK_ADDBLOCK_POSITION_FLATNAV;
$THEME->iconsystem       = \core\output\icon_system::FONTAWESOME;

$THEME->enable_dock          = false;
$THEME->haseditswitch        = true;
$THEME->usescourseindex      = true;
$THEME->activityheaderconfig = [
    'notitle' => true,
];
