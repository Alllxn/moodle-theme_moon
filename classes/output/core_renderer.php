<?php
namespace theme_moon\output;

defined('MOODLE_INTERNAL') || die();

class core_renderer extends \theme_boost\output\core_renderer {

    public function htmlattributes() {
        $attrs = parent::htmlattributes();
        // Cookie set by the AMD module. PHP reads it server-side so the class
        // is in the HTML from the start — no client-side flash.
        $cookie = isset($_COOKIE['moon_darkmode']) ? $_COOKIE['moon_darkmode'] : '';
        if ($cookie === 'dark') {
            $attrs .= ' class="dark-mode"';
        }
        return $attrs;
    }

    public function standard_head_html() {
        $this->page->requires->js_call_amd('theme_moon/darkmode', 'init');
        $this->page->requires->js_call_amd('theme_moon/router', 'init');
        return parent::standard_head_html();
    }
}
