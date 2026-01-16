<?php
/**
 * Icons management class for AI Share & Summarize plugin
 *
 * @package AiShareSummarize
 * @since 1.2.0
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Class to handle icons for buttons
 */
class AyudaWP_AISS_Icons {
    
    /**
     * Get SVG icon for a specific platform
     *
     * @param string $platform Platform identifier
     * @param int $size Icon size in pixels
     * @return string SVG icon HTML
     */
    public static function ayudawp_get_icon($platform, $size = 16) {
        $icons = self::ayudawp_get_icons_data();
        
        if (!isset($icons[$platform])) {
            return '';
        }
        
        $icon_data = $icons[$platform];
        
        return sprintf(
            '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ayudawp-icon ayudawp-icon-%s">%s</svg>',
            $size,
            $size,
            esc_attr($platform),
            $icon_data
        );
    }
    
    /**
     * Get all icons data (SVG paths)
     *
     * @return array Icons data with SVG paths
     */
    private static function ayudawp_get_icons_data() {
        return array(
            'twitter' => '<path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path>',
            
            'linkedin' => '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>',
            
            'facebook' => '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>',
            
            'telegram' => '<path d="m22 2-20 9 5.5 2L16 6l-4 6 4.5 2 5.5-12z"></path><path d="M7.5 13l-2 6.5L8 17l4-2"></path>',
            
            'whatsapp' => '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>',
            
            'email' => '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline>',
            
            'raindrop' => '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>',
            
            'reddit' => '<circle cx="12" cy="8" r="1"></circle><circle cx="9" cy="12" r="1"></circle><circle cx="15" cy="12" r="1"></circle><path d="M22 12c0 5.52-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2s10 4.48 10 10z"></path><path d="M8 14s1 2 4 2 4-2 4-2"></path><path d="M18 8c0-1.1-.9-2-2-2-.5 0-1 .2-1.3.5"></path>',
            
            'bluesky' => '<path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm5 13l-5-3-5 3V7l5 3 5-3v8z"></path>',
            
            // LINE icon - Smiley face in speech bubble (distinctive from Facebook)
            'line' => '<path d="M12 2C6.48 2 2 5.94 2 10.7c0 2.58 1.29 4.88 3.3 6.42-.1.35-.54 2.02-.62 2.35-.1.4.15.4.32.29.13-.09 2.03-1.34 2.86-1.89.73.11 1.48.17 2.14.17 5.52 0 10-3.94 10-8.7S17.52 2 12 2z"></path><circle cx="8" cy="10" r="1" fill="currentColor" stroke="none"></circle><circle cx="12" cy="10" r="1" fill="currentColor" stroke="none"></circle><circle cx="16" cy="10" r="1" fill="currentColor" stroke="none"></circle>',
            
            'claude' => '<circle cx="12" cy="12" r="3"></circle><path d="M12 1v6m0 6v6m11-7h-6m-6 0H1m15.5-6.5l-4.24 4.24m-6.36 0L1.5 6.5m16 11l-4.24-4.24m-6.36 0L1.5 17.5"></path>',
            
            'chatgpt' => '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><path d="M8 9h8m-8 4h6"></path>',
            
            'google_ai' => '<circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path><path d="M15 8l-1 1-1-1 1-1z"></path>',
            
            'gemini' => '<path d="M12 2L16 12L12 22L8 12Z"></path><path d="M2 12L12 8L22 12L12 16Z"></path>',
            
            'grok' => '<circle cx="12" cy="12" r="9" fill="none"></circle><path d="m6 6 12 12"></path>',
            
            'perplexity' => '<circle cx="7" cy="7" r="1.5"></circle><circle cx="12" cy="7" r="1.5"></circle><circle cx="17" cy="7" r="1.5"></circle><circle cx="7" cy="12" r="1.5"></circle><circle cx="12" cy="12" r="1.5"></circle><circle cx="17" cy="12" r="1.5"></circle><circle cx="7" cy="17" r="1.5"></circle><circle cx="12" cy="17" r="1.5"></circle><circle cx="17" cy="17" r="1.5"></circle>',
            
            'deepseek' => '<path d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"></path>',
            
            'mistral' => '<path d="M3 3v18h18V3H3zm16 16H5V5h14v14zm-7-7L8 8v8l4-4zm0 0l4-4v8l-4-4z"></path>',
            
            'copilot' => '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><path d="M9 14l2 2 4-4"></path>'
        );
    }
    
    /**
     * Get icon with wrapper for button
     *
     * @param string $platform Platform identifier
     * @param int $size Icon size
     * @return string Icon HTML with wrapper
     */
    public static function ayudawp_get_button_icon($platform, $size = 16) {
        $icon = self::ayudawp_get_icon($platform, $size);
        
        if (empty($icon)) {
            return '';
        }
        
        return '<span class="ayudawp-icon-wrapper">' . $icon . '</span>';
    }
}
