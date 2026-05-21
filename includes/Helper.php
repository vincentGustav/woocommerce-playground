<?php

namespace WooCommerceQuantityAlert;

defined('ABSPATH') || exit;

class Helper {
    public static function writeLog($log) {
        if (is_array($log) || is_object($log)) {
            error_log(print_r($log, true));
        } else {
            error_log($log);
        }
    }
}

return new Helper();
