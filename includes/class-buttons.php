<?php
/**
 * Buttons generation class for AI Share & Summarize plugin
 *
 * @package AiShareSummarize
 * @since 1.2.0
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Class to handle button generation and configuration
 */
class AyudaWP_AISS_Buttons {
    
    /**
     * Generate complete buttons HTML
     *
     * @param array $enabled_buttons List of enabled buttons
     * @param array $options Plugin options
     * @param string $url Current URL
     * @param string $title Current title
     * @return string Complete buttons HTML
     */
    public static function ayudawp_generate_buttons_html($enabled_buttons = null, $options = null, $url = null, $title = null) {
        if ($options === null) {
            $options = get_option('ayudawp_aiss_options');
        }
        
        if ($enabled_buttons === null) {
            $enabled_buttons = isset($options['enabled_buttons']) ? $options['enabled_buttons'] : array();
        }
        
        if (empty($enabled_buttons) || !is_array($enabled_buttons)) {
            return '';
        }
        
        if ($url === null) {
            $url = get_permalink();
        }
        
        if ($title === null) {
            $title = get_the_title();
        }
        
        $button_order = isset($options['button_order']) ? $options['button_order'] : 'ayudawp_ai_first';
        $button_alignment = isset($options['button_alignment']) ? $options['button_alignment'] : 'left';
        $title_text = isset($options['title_text']) ? $options['title_text'] : 'Social Share or Summarize with AI';
        $title_style = isset($options['title_style']) ? $options['title_style'] : 'span';
        $color_style = isset($options['button_colors']) ? $options['button_colors'] : 'brand';
        $show_icons = isset($options['show_icons']) ? $options['show_icons'] : false;
        $icon_style = isset($options['icon_style']) ? $options['icon_style'] : 'circular';
        $seo_button_type = isset($options['seo_button_type']) ? $options['seo_button_type'] : 'link';
        
        $enabled_buttons = self::ayudawp_order_buttons($enabled_buttons, $button_order);
        
        // Determine CSS classes
        $container_classes = array('ayudawp-share-buttons');
        
        // Add alignment class
        if ($button_alignment === 'center') {
            $container_classes[] = 'ayudawp-aiss-centered';
        }
        
        if ($color_style === 'icons-only') {
            $container_classes[] = 'icons-only';
            $container_classes[] = $icon_style; // rounded or square
            $show_icons = true; // Force icons for icons-only style
        } elseif ($color_style !== 'default') {
            $container_classes[] = $color_style;
        }
        
        if ($show_icons && $color_style !== 'icons-only') {
            $container_classes[] = 'with-icons';
        }
        
        $style_class = implode(' ', $container_classes);
        
        $html = '<div class="' . esc_attr($style_class) . '">';
        
        // Add title if not empty and not icons-only style
        if (!empty(trim($title_text)) && $color_style !== 'icons-only') {
            $html .= '<' . esc_attr($title_style) . ' class="ayudawp-title">' . esc_html($title_text) . '</' . esc_attr($title_style) . '>';
        }
        
        $html .= '<div class="ayudawp-buttons-container">';
        
        foreach ($enabled_buttons as $button) {
            $button_html = self::ayudawp_get_button_html($button, $url, $title, $options, $show_icons, $color_style, $seo_button_type);
            $html .= $button_html;
        }
        
        $html .= '</div></div>';
        
        return $html;
    }
    
    /**
     * Generate individual button HTML
     *
     * @param string $button Button type
     * @param string $url Current URL
     * @param string $title Current title
     * @param array $options Plugin options
     * @param bool $show_icons Whether to show icons
     * @param string $color_style Color style
     * @param string $seo_button_type Button HTML type ('link' or 'button')
     * @return string Button HTML
     */
    public static function ayudawp_get_button_html($button, $url, $title, $options, $show_icons = false, $color_style = 'default', $seo_button_type = 'link') {
        $twitter_handle = isset($options['twitter_handle']) ? $options['twitter_handle'] : '';
        $custom_text = isset($options['custom_text']) ? $options['custom_text'] : '';
        $prompt = isset($options['default_prompt']) ? $options['default_prompt'] : ayudawp_aiss_get_default_prompt();
        
        $full_prompt = $prompt;
        if (!empty($custom_text)) {
            $full_prompt .= ' ' . $custom_text;
        }
        $full_prompt .= ' Source: ' . $url;
        
        $buttons_config = array(
            'twitter' => array(
                'label' => 'X (Twitter)',
                'url' => 'https://twitter.com/intent/tweet?text=' . urlencode($title . ' ' . $twitter_handle) . '&url=' . urlencode($url),
                'class' => 'twitter'
            ),
            'linkedin' => array(
                'label' => 'LinkedIn',
                'url' => 'https://www.linkedin.com/sharing/share-offsite/?url=' . urlencode($url),
                'class' => 'linkedin'
            ),
            'facebook' => array(
                'label' => 'Facebook',
                'url' => 'https://www.facebook.com/sharer/sharer.php?u=' . urlencode($url),
                'class' => 'facebook'
            ),
            'telegram' => array(
                'label' => 'Telegram',
                'url' => 'https://t.me/share/url?url=' . urlencode($url) . '&text=' . urlencode($title),
                'class' => 'telegram'
            ),
            'whatsapp' => array(
                'label' => 'WhatsApp',
                'url' => 'https://api.whatsapp.com/send?text=' . urlencode($title . ' ' . $url),
                'class' => 'whatsapp'
            ),
            'email' => array(
                'label' => 'Email',
                'url' => 'mailto:?subject=' . urlencode($title) . '&body=' . urlencode($url),
                'class' => 'email'
            ),
            'raindrop' => array(
                'label' => 'Raindrop',
                'url' => 'https://app.raindrop.io/add?link=' . urlencode($url) . '&title=' . urlencode($title),
                'class' => 'raindrop'
            ),
            'reddit' => array(
                'label' => 'Reddit',
                'url' => 'https://www.reddit.com/submit?url=' . urlencode($url) . '&title=' . urlencode($title),
                'class' => 'reddit'
            ),
            'bluesky' => array(
                'label' => 'Bluesky',
                'url' => 'https://bsky.app/intent/compose?text=' . urlencode($title . ' ' . $url),
                'class' => 'bluesky'
            ),
            'line' => array(
                'label' => 'LINE',
                'url' => 'https://social-plugins.line.me/lineit/share?url=' . urlencode($url),
                'class' => 'line'
            ),
            'claude' => array(
                'label' => 'Claude',
                'url' => 'https://claude.ai/new?q=' . urlencode($full_prompt),
                'class' => 'claude ai'
            ),
            'chatgpt' => array(
                'label' => 'ChatGPT',
                'url' => 'https://chatgpt.com/?q=' . urlencode($full_prompt),
                'class' => 'chatgpt ai'
            ),
            'google_ai' => array(
                'label' => 'Google AI',
                'url' => 'https://www.google.com/search?udm=50&aep=11&q=' . urlencode($full_prompt),
                'class' => 'google-ai ai'
            ),
            'gemini' => array(
                'label' => 'Gemini',
                'url' => 'https://gemini.google.com/app?prompt=' . urlencode($full_prompt),
                'class' => 'gemini ai'
            ),
            'grok' => array(
                'label' => 'Grok',
                'url' => 'https://grok.com/?q=' . urlencode($full_prompt),
                'class' => 'grok ai'
            ),
            'perplexity' => array(
                'label' => 'Perplexity',
                'url' => 'https://www.perplexity.ai/?q=' . urlencode($full_prompt),
                'class' => 'perplexity ai'
            ),
            // DeepSeek: Uses prompt parameter for copy-to-clipboard behavior (no direct URL support)
            'deepseek' => array(
                'label' => 'DeepSeek',
                'url' => 'https://chat.deepseek.com/?prompt=' . urlencode($full_prompt),
                'class' => 'deepseek ai'
            ),
            'mistral' => array(
                'label' => 'Mistral',
                'url' => 'https://chat.mistral.ai/chat?q=' . urlencode($full_prompt),
                'class' => 'mistral ai'
            ),
            // Copilot: Uses prompt parameter for copy-to-clipboard behavior (q= parameter no longer works)
            'copilot' => array(
                'label' => 'Copilot',
                'url' => 'https://copilot.microsoft.com/?prompt=' . urlencode($full_prompt),
                'class' => 'copilot ai'
            )
        );
        
        if (!isset($buttons_config[$button])) {
            return '';
        }
        
        $config = $buttons_config[$button];
        
        // Get icon if needed
        $icon_html = '';
        if ($show_icons) {
            $icon_size = ($color_style === 'icons-only') ? 20 : 16;
            $icon_html = AyudaWP_AISS_Icons::ayudawp_get_button_icon($button, $icon_size);
        }
        
        // Build button content
        $button_content = $icon_html;
        if ($color_style !== 'icons-only') {
            if (!empty($icon_html)) {
                $button_content .= '<span class="ayudawp-button-text">' . esc_html($config['label']) . '</span>';
            } else {
                $button_content = esc_html($config['label']);
            }
        }
        
        // Generate HTML based on seo_button_type
        if ($seo_button_type === 'button') {
            return sprintf(
                '<button type="button" class="ayudawp-share-btn %s" data-url="%s" data-platform="%s" aria-label="%s">%s</button>',
                esc_attr($config['class']),
                esc_attr($config['url']),
                esc_attr($button),
                // translators: %s is the button label
                esc_attr(sprintf(__('Share in %s', 'ai-share-summarize'), $config['label'])),
                $button_content
            );
        } else {
            // Default: generate <a> elements WITH data attributes for JavaScript handling
            return sprintf(
                '<a href="%s" class="ayudawp-share-btn %s" data-url="%s" data-platform="%s" target="_blank" rel="nofollow noopener" aria-label="%s">%s</a>',
                esc_url($config['url']),
                esc_attr($config['class']),
                esc_attr($config['url']),
                esc_attr($button),
                // translators: %s is the button label
                esc_attr(sprintf(__('Share in %s', 'ai-share-summarize'), $config['label'])),
                $button_content
            );
        }
    }
    
    /**
     * Order buttons according to configuration
     *
     * @param array $buttons List of buttons
     * @param string $order Order type
     * @return array Ordered buttons
     */
    public static function ayudawp_order_buttons($buttons, $order) {
        $social_buttons = ayudawp_aiss_get_social_buttons();
        $ai_buttons = ayudawp_aiss_get_ai_buttons();
        
        switch ($order) {
            case 'ayudawp_ai_first':
                $social = array_intersect($buttons, $social_buttons);
                $ai = array_intersect($buttons, $ai_buttons);
                return array_merge($ai, $social);
                
            case 'ayudawp_mixed':
                $social = array_values(array_intersect($buttons, $social_buttons));
                $ai = array_values(array_intersect($buttons, $ai_buttons));
                $mixed = array();
                $max_length = max(count($social), count($ai));
                
                for ($i = 0; $i < $max_length; $i++) {
                    if (isset($social[$i])) $mixed[] = $social[$i];
                    if (isset($ai[$i])) $mixed[] = $ai[$i];
                }
                return $mixed;
                
            case 'ayudawp_social_first':
            default:
                $social = array_intersect($buttons, $social_buttons);
                $ai = array_intersect($buttons, $ai_buttons);
                return array_merge($social, $ai);
        }
    }
}