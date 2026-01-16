<?php
/**
 * Admin functionality for AI Share & Summarize plugin
 *
 * @package AiShareSummarize
 * @since 1.2.0
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Class to handle admin functionality
 */
class AyudaWP_AISS_Admin {
    
    /**
     * Constructor
     */
    public function __construct() {
        add_action('admin_enqueue_scripts', array($this, 'ayudawp_admin_enqueue_scripts'));
        add_action('admin_menu', array($this, 'ayudawp_add_admin_menu'));
        add_action('admin_init', array($this, 'ayudawp_admin_init'));
        add_action('admin_notices', array($this, 'ayudawp_activation_notice'));
        add_action('wp_ajax_ayudawp_dismiss_activation_notice', array($this, 'ayudawp_dismiss_activation_notice'));
        add_filter('plugin_action_links_' . AYUDAWP_AISS_PLUGIN_BASENAME, array($this, 'ayudawp_add_settings_link'));
    }
    
    /**
     * Enqueue admin scripts and styles
     *
     * @param string $hook Current admin page hook
     */
    public function ayudawp_admin_enqueue_scripts($hook) {
        if ($hook !== 'settings_page_ai-share-summarize') {
            return;
        }
        
        // Load thickbox for plugin install modals
        add_thickbox();
        
        wp_add_inline_style('wp-admin', '
            .ayudawp-info-link {
                font-style: italic;
                color: #646970;
            }
            .form-table th {
                width: 200px;
            }
            .ayudawp-icon-preview {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                margin: 10px 0;
                padding: 8px 12px;
                background: #f8f9fa;
                border: 1px solid #ddd;
                border-radius: 4px;
            }
            .ayudawp-icon-preview svg {
                width: 16px;
                height: 16px;
            }
            .ayudawp-danger-zone {
                padding: 15px;
                margin-top: 10px;
                border: 2px solid #dc3232;
                background: #fff2f2;
                border-radius: 4px;
            }
            .ayudawp-danger-zone label {
                display: flex;
                align-items: center;
                gap: 8px;
                font-weight: 600;
                color: #dc3232;
            }
            .ayudawp-warning {
                font-weight: 500;
                margin-top: 8px;
            }
            .ayudawp-seo-option {
                background: #f9f9f9;
                padding: 15px;
                margin: 10px 0;
                border-left: 4px solid #0073aa;
                border-radius: 4px;
            }

            .ayudawp-seo-note {
                border: 1px solid #0073aa;
                padding: 12px;
                border-radius: 4px;
                margin-top: 15px;
            }
            /* SEO Integration section */
            .ayudawp-seo-integration {
                background: #f9f9f9;
                padding: 15px;
                margin: 10px 0;
                border-radius: 4px;
            }
            .ayudawp-seo-detected {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                color: #00a32a;
                font-weight: 500;
                margin-left: 15px;
            }
            .ayudawp-seo-detected .dashicons {
                color: #00a32a;
            }
            .ayudawp-seo-not-detected {
                color: #646970;
                font-style: italic;
                margin-left: 15px;
            }
            /* Promotional notice - 3 columns layout */
            .ayudawp-promo-notice {
                background: #f6f7f7;
                border: 1px solid #c3c4c7;
                padding: 20px;
                margin-top: 30px;
            }
            .ayudawp-promo-notice > h4 {
                margin: 0 0 20px;
                font-size: 15px;
                font-weight: 600;
                color: #1d2327;
            }
            .ayudawp-promo-columns {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 25px;
            }
            .ayudawp-promo-column {
                background: #fff;
                border: 1px solid #dcdcde;
                padding: 20px;
                display: flex;
                flex-direction: column;
            }
            .ayudawp-promo-column > .dashicons {
                font-size: 28px;
                width: 28px;
                height: 28px;
                color: #0073aa;
                margin-bottom: 12px;
            }
            .ayudawp-promo-column h5 {
                margin: 0 0 10px;
                font-size: 13px;
                font-weight: 600;
                color: #1d2327;
                line-height: 1.4;
            }
            .ayudawp-promo-column p {
                margin: 0 0 15px;
                color: #50575e;
                font-size: 13px;
                line-height: 1.5;
                flex-grow: 1;
            }
            .ayudawp-promo-column .button {
                align-self: flex-start;
                white-space: normal;
                height: auto;
                line-height: 1.4;
                padding: 6px 12px;
            }
            @media screen and (max-width: 1200px) {
                .ayudawp-promo-columns {
                    grid-template-columns: repeat(2, 1fr);
                }
            }
            @media screen and (max-width: 782px) {
                .ayudawp-promo-columns {
                    grid-template-columns: 1fr;
                }
            }
        ');
        
        // Add inline script for activation notice dismissal
        wp_add_inline_script('jquery', '
            jQuery(document).ready(function($) {
                $(document).on("click", ".notice[data-notice=\"ayudawp-aiss-activation\"] .notice-dismiss", function() {
                    $.post(ajaxurl, {
                        action: "ayudawp_dismiss_activation_notice",
                        nonce: "' . esc_attr(wp_create_nonce('ayudawp_dismiss_notice')) . '"
                    });
                });
            });
        ');
    }
    
    /**
     * Add settings link to plugins page
     *
     * @param array $links Plugin action links
     * @return array Modified links
     */
    public function ayudawp_add_settings_link($links) {
        $settings_link = '<a href="' . esc_url(admin_url('options-general.php?page=ai-share-summarize')) . '">' . esc_html__('Settings', 'ai-share-summarize') . '</a>';
        array_unshift($links, $settings_link);
        return $links;
    }
    
    /**
     * Show activation notice
     */
    public function ayudawp_activation_notice() {
        if (get_current_screen()->id !== 'plugins' || get_option('ayudawp_aiss_activation_notice_dismissed')) {
            return;
        }
        
        if (get_transient('ayudawp_aiss_just_activated')) {
            ?>
            <div class="notice notice-success is-dismissible" data-notice="ayudawp-aiss-activation">
                <p>
                    <strong><?php esc_html_e('AI Share & Summarize is active!', 'ai-share-summarize'); ?></strong>
                    <?php esc_html_e('You can now start getting traffic from the main social networks and artificial intelligences!', 'ai-share-summarize'); ?>
                    <a href="<?php echo esc_url(admin_url('options-general.php?page=ai-share-summarize')); ?>" class="button button-primary" style="margin-left: 10px;">
                        <?php esc_html_e('Go to settings page', 'ai-share-summarize'); ?>
                    </a>
                </p>
            </div>
            <?php
            
            delete_transient('ayudawp_aiss_just_activated');
        }
    }
    
    /**
     * Handle activation notice dismissal
     */
    public function ayudawp_dismiss_activation_notice() {
        if (!isset($_POST['nonce'])) {
            wp_die('Security check failed');
        }
        
        if (!wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['nonce'])), 'ayudawp_dismiss_notice')) {
            wp_die('Security check failed');
        }
        
        update_option('ayudawp_aiss_activation_notice_dismissed', true);
        wp_die();
    }
    
    /**
     * Add admin menu
     */
    public function ayudawp_add_admin_menu() {
        add_options_page(
            esc_html__('AI Share & Summarize Settings', 'ai-share-summarize'),
            esc_html__('AI Share & Summarize', 'ai-share-summarize'),
            'manage_options',
            'ai-share-summarize',
            array($this, 'ayudawp_admin_page')
        );
    }
    
    /**
     * Initialize admin settings
     */
    public function ayudawp_admin_init() {
        register_setting('ayudawp_aiss_settings', 'ayudawp_aiss_options', 'ayudawp_aiss_validate_options');
        
        add_settings_section(
            'ayudawp_aiss_main',
            esc_html__('General Settings', 'ai-share-summarize'),
            array($this, 'ayudawp_section_callback'),
            'ayudawp_aiss_settings'
        );
        
        // Register all settings fields
        $this->ayudawp_register_settings_fields();
    }
    
    /**
     * Register settings fields
     */
    private function ayudawp_register_settings_fields() {
        $fields = array(
            'default_prompt' => esc_html__('AIs Default Prompt', 'ai-share-summarize'),
            'enabled_buttons' => esc_html__('Enabled buttons', 'ai-share-summarize'),
            'display_locations' => esc_html__('Where to display the buttons', 'ai-share-summarize'),
            'auto_insert_position' => esc_html__('Automatic insertion position', 'ai-share-summarize'),
            'auto_insert_content_types' => esc_html__('Automatic insertion by content type', 'ai-share-summarize'),
            'seo_integration' => esc_html__('SEO Integration', 'ai-share-summarize'),
            'twitter_handle' => esc_html__('X handle to mention', 'ai-share-summarize'),
            'custom_text' => esc_html__('Custom text in prompts', 'ai-share-summarize'),
            'title_text' => esc_html__('Title text before buttons', 'ai-share-summarize'),
            'title_style' => esc_html__('Title style', 'ai-share-summarize'),
            'button_order' => esc_html__('Buttons order', 'ai-share-summarize'),
            'button_alignment' => esc_html__('Button alignment', 'ai-share-summarize'),
            'button_colors' => esc_html__('Button style', 'ai-share-summarize'),
            'show_icons' => esc_html__('Show icons', 'ai-share-summarize'),
            'icon_style' => esc_html__('Icons only style', 'ai-share-summarize'),
            'seo_button_type' => esc_html__('Button HTML Type', 'ai-share-summarize'),
            'delete_data_on_uninstall' => esc_html__('Data cleanup', 'ai-share-summarize')
        );
        
        foreach ($fields as $field_id => $field_title) {
            add_settings_field(
                $field_id,
                $field_title,
                array($this, 'ayudawp_' . $field_id . '_callback'),
                'ayudawp_aiss_settings',
                'ayudawp_aiss_main'
            );
        }
    }
    
    /**
     * Admin page content
     */
    public function ayudawp_admin_page() {
        ?>
        <div class="wrap">
            <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
            <form action="options.php" method="post">
                <?php
                settings_fields('ayudawp_aiss_settings');
                do_settings_sections('ayudawp_aiss_settings');
                submit_button();
                ?>
            </form>
            
            <!-- Promotional notice - 3 columns -->
            <div class="ayudawp-promo-notice">
                <h4><?php esc_html_e('Need help?', 'ai-share-summarize'); ?></h4>
                <div class="ayudawp-promo-columns">
                    <div class="ayudawp-promo-column">
                        <span class="dashicons dashicons-chart-area"></span>
                        <h5><?php esc_html_e('Want to monitor AI crawlers?', 'ai-share-summarize'); ?></h5>
                        <p><?php esc_html_e('Track, analyze and control AI crawler visits to your site. Monitor GPTBot, ClaudeBot, PerplexityBot and 50+ AI crawlers with detailed analytics.', 'ai-share-summarize'); ?></p>
                        <a href="<?php echo esc_url(admin_url('plugin-install.php?tab=plugin-information&plugin=vigia&TB_iframe=true&width=772&height=618')); ?>" class="button thickbox">
                            <?php esc_html_e('Install VigIA', 'ai-share-summarize'); ?>
                        </a>
                    </div>
                    <div class="ayudawp-promo-column">
                        <span class="dashicons dashicons-welcome-view-site"></span>
                        <h5><?php esc_html_e('Want to improve your plugin visibility?', 'ai-share-summarize'); ?></h5>
                        <p><?php esc_html_e('Add beautiful buttons linking to your WordPress.org plugin page with download count, ratings and more. Perfect for plugin authors.', 'ai-share-summarize'); ?></p>
                        <a href="<?php echo esc_url(admin_url('plugin-install.php?tab=plugin-information&plugin=seo-read-more-buttons-ayudawp&TB_iframe=true&width=772&height=618')); ?>" class="button thickbox">
                            <?php esc_html_e('Install SEO Readme Buttons', 'ai-share-summarize'); ?>
                        </a>
                    </div>
                    <div class="ayudawp-promo-column">
                        <span class="dashicons dashicons-admin-tools"></span>
                        <h5><?php esc_html_e('Need help with your website?', 'ai-share-summarize'); ?></h5>
                        <p><?php esc_html_e('We offer professional WordPress maintenance services: security monitoring, regular backups, performance optimization, and priority support.', 'ai-share-summarize'); ?></p>
                        <a href="https://mantenimiento.ayudawp.com" target="_blank" rel="noopener noreferrer" class="button button-primary">
                            <?php esc_html_e('Learn more', 'ai-share-summarize'); ?>
                        </a>
                    </div>
                </div>
            </div>
        </div>
        <?php
    }
    
/**
     * Main section callback
     */
    public function ayudawp_section_callback() {
        /* translators: Plugin page URL. Change wordpress.org to your locale if needed (e.g., es.wordpress.org, de.wordpress.org) */
        $plugin_url = __('https://wordpress.org/plugins/ai-share-summarize/', 'ai-share-summarize');
        
        echo '<p>' . esc_html__('Configure how and where to display share buttons and generate summaries with AI.', 'ai-share-summarize');
        echo ' <span class="ayudawp-info-link">(' . esc_html__('You can also customize display using shortcodes as described in the', 'ai-share-summarize') . ' <a href="' . esc_url($plugin_url) . '" target="_blank" rel="noopener">' . esc_html__('plugin page', 'ai-share-summarize') . '</a>)</span>';
        echo '</p>';
    }
    
    // Field callbacks
    
    public function ayudawp_default_prompt_callback() {
        $options = get_option('ayudawp_aiss_options');
        $value = isset($options['default_prompt']) ? $options['default_prompt'] : ayudawp_aiss_get_default_prompt();
        ?>
        <textarea name="ayudawp_aiss_options[default_prompt]" rows="5" cols="70" class="large-text"><?php echo esc_textarea($value); ?></textarea>
        <p class="description"><?php esc_html_e('Prompt to be sent to AIs to generate the summary with citation.', 'ai-share-summarize'); ?></p>
        <?php
    }
    
    public function ayudawp_enabled_buttons_callback() {
        $options = get_option('ayudawp_aiss_options');
        $enabled = isset($options['enabled_buttons']) ? $options['enabled_buttons'] : array();
        
        if (!is_array($enabled)) {
            $enabled = array();
        }
        
        $buttons = ayudawp_aiss_get_available_buttons();
        
        echo '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-bottom: 10px;">';
        
        foreach ($buttons as $key => $label) {
            $checked = in_array($key, $enabled) ? 'checked="checked"' : '';
            
            // Show icon preview
            $icon_preview = AyudaWP_AISS_Icons::ayudawp_get_icon($key, 16);
            
            echo '<label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" name="ayudawp_aiss_options[enabled_buttons][]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    <span class="ayudawp-icon-preview">' . wp_kses($icon_preview, array('svg' => array('width' => array(), 'height' => array(), 'viewBox' => array(), 'fill' => array(), 'stroke' => array(), 'stroke-width' => array(), 'stroke-linecap' => array(), 'stroke-linejoin' => array(), 'class' => array()), 'path' => array('d' => array()), 'circle' => array('cx' => array(), 'cy' => array(), 'r' => array(), 'fill' => array(), 'stroke' => array()), 'rect' => array('x' => array(), 'y' => array(), 'width' => array(), 'height' => array(), 'rx' => array(), 'ry' => array()), 'polyline' => array('points' => array()), 'span' => array('class' => array()))) . ' <span>' . esc_html($label) . '</span></span>
                  </label>';
        }
        
        echo '</div>';
        echo '<p class="description">' . esc_html__('Select which buttons to display on the frontend.', 'ai-share-summarize') . '</p>';
    }
    
    public function ayudawp_display_locations_callback() {
        $options = get_option('ayudawp_aiss_options');
        $locations = isset($options['display_locations']) ? $options['display_locations'] : array();
        
        if (!is_array($locations)) {
            $locations = array();
        }
        
        $available_locations = array(
            'posts' => esc_html__('Posts', 'ai-share-summarize'),
            'pages' => esc_html__('Pages', 'ai-share-summarize'),
            'archives' => esc_html__('Archives', 'ai-share-summarize'),
            'home' => esc_html__('Home', 'ai-share-summarize'),
            'cpt' => esc_html__('Custom Post Types', 'ai-share-summarize')
        );
        
        echo '<p class="description">' . esc_html__('Select in which types of content to display the buttons:', 'ai-share-summarize') . '</p>';
        
        foreach ($available_locations as $key => $label) {
            $checked = in_array($key, $locations) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="checkbox" name="ayudawp_aiss_options[display_locations][]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    ' . esc_html($label) . '
                  </label>';
        }
    }
    
    public function ayudawp_auto_insert_position_callback() {
        $options = get_option('ayudawp_aiss_options');
        $position = isset($options['auto_insert_position']) ? $options['auto_insert_position'] : 'after_content';
        
        $positions = array(
            'disabled' => esc_html__('Disabled (shortcode only mode)', 'ai-share-summarize'),
            'before_content' => esc_html__('Before the content', 'ai-share-summarize'),
            'after_content' => esc_html__('After the content', 'ai-share-summarize'),
            'both' => esc_html__('Before and after the content', 'ai-share-summarize')
        );
        
        echo '<p class="description">' . esc_html__('Select where to automatically insert the buttons:', 'ai-share-summarize') . '</p>';
        
        foreach ($positions as $key => $label) {
            $checked = ($position === $key) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="radio" name="ayudawp_aiss_options[auto_insert_position]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    ' . esc_html($label) . '
                  </label>';
        }
        
        echo '<p class="description" style="margin-top: 10px;"><strong>' . esc_html__('Note:', 'ai-share-summarize') . '</strong> ' . esc_html__('When disabled, it will only be displayed using the shortcode [ayudawp_share_buttons].', 'ai-share-summarize') . '</p>';
    }
    
    public function ayudawp_auto_insert_content_types_callback() {
        $options = get_option('ayudawp_aiss_options');
        $content_types = isset($options['auto_insert_content_types']) ? $options['auto_insert_content_types'] : array();
        
        if (!is_array($content_types)) {
            $content_types = array();
        }
        
        $post_types = get_post_types(array('public' => true), 'objects');
        
        echo '<p class="description">' . esc_html__('Select the types of content in which to automatically insert the buttons:', 'ai-share-summarize') . '</p>';
        echo '<div style="max-height: 200px; overflow-y: auto; border: 1px solid #ddd; padding: 10px; margin-top: 5px;">';
        
        foreach ($post_types as $post_type) {
            $checked = in_array($post_type->name, $content_types) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="checkbox" name="ayudawp_aiss_options[auto_insert_content_types][]" value="' . esc_attr($post_type->name) . '" ' . esc_attr($checked) . '> 
                    <strong>' . esc_html($post_type->label) . '</strong> (' . esc_html($post_type->name) . ')
                  </label>';
        }
        
        echo '</div>';
        echo '<p class="description" style="margin-top: 10px;">' . esc_html__('It will only be applied to singular content (not to lists or files).', 'ai-share-summarize') . '</p>';
    }
    
    /**
     * SEO Integration callback
     */
    public function ayudawp_seo_integration_callback() {
        $options = get_option('ayudawp_aiss_options');
        $exclude_noindex = isset($options['exclude_noindex']) ? $options['exclude_noindex'] : true;
        
        // Detect SEO plugin
        $seo_plugin = AyudaWP_AISS_SEO_Integration::ayudawp_detect_seo_plugin();
        
        ?>
        <div class="ayudawp-seo-integration">
            <label style="display: flex; align-items: center; gap: 8px;">
                <input type="checkbox" name="ayudawp_aiss_options[exclude_noindex]" value="1" <?php checked($exclude_noindex, true); ?>>
                <?php esc_html_e('Exclude noindex content', 'ai-share-summarize'); ?>
            </label>
            <p class="description" style="margin-top: 8px; margin-left: 24px;">
                <?php esc_html_e('Automatically exclude content marked as noindex in your SEO plugin.', 'ai-share-summarize'); ?>
                <?php if ($seo_plugin) : ?>
                    <span class="ayudawp-seo-detected">
                        <span class="dashicons dashicons-yes-alt"></span>
                        <?php
                        /* translators: %s: SEO plugin name */
                        printf(esc_html__('Detected: %s', 'ai-share-summarize'), esc_html($seo_plugin['name']));
                        ?>
                    </span>
                <?php else : ?>
                    <span class="ayudawp-seo-not-detected">
                        <?php esc_html_e('No compatible SEO plugin detected', 'ai-share-summarize'); ?>
                    </span>
                <?php endif; ?>
            </p>
        </div>
        <p class="description" style="margin-top: 10px;">
            <?php esc_html_e('Compatible with:', 'ai-share-summarize'); ?> Yoast SEO, Rank Math, All in One SEO, SEOPress, The SEO Framework
        </p>
        <?php
    }
    
    public function ayudawp_twitter_handle_callback() {
        $options = get_option('ayudawp_aiss_options');
        $value = isset($options['twitter_handle']) ? $options['twitter_handle'] : '';
        ?>
        <input type="text" name="ayudawp_aiss_options[twitter_handle]" value="<?php echo esc_attr($value); ?>" class="regular-text" placeholder="<?php esc_attr_e('@yourname', 'ai-share-summarize'); ?>">
        <p class="description"><?php esc_html_e('X/Twitter user to mention (include the @)', 'ai-share-summarize'); ?></p>
        <?php
    }
    
    public function ayudawp_custom_text_callback() {
        $options = get_option('ayudawp_aiss_options');
        $value = isset($options['custom_text']) ? $options['custom_text'] : '';
        ?>
        <textarea name="ayudawp_aiss_options[custom_text]" rows="3" cols="70" class="large-text"><?php echo esc_textarea($value); ?></textarea>
        <p class="description">
            <?php esc_html_e('Additional text to be added at the end of AI prompts, before the link to the source.', 'ai-share-summarize'); ?>
            <br>
            <strong><?php esc_html_e('Tip:', 'ai-share-summarize'); ?></strong> 
            <?php esc_html_e('Google AI Mode responds in English by default. To get responses in your language, add: "Deliver the response in [your language]"', 'ai-share-summarize'); ?>
        </p>
        <?php
    }
    
    public function ayudawp_title_text_callback() {
        $options = get_option('ayudawp_aiss_options');
        $value = isset($options['title_text']) ? $options['title_text'] : __('Social Share or Summarize with AI', 'ai-share-summarize');
        ?>
        <input type="text" name="ayudawp_aiss_options[title_text]" value="<?php echo esc_attr($value); ?>" class="large-text">
        <p class="description"><?php esc_html_e('Text to display before the buttons. Leave empty to hide the title completely.', 'ai-share-summarize'); ?></p>
        <?php
    }
    
    public function ayudawp_title_style_callback() {
        $options = get_option('ayudawp_aiss_options');
        $style = isset($options['title_style']) ? $options['title_style'] : 'span';
        
        $styles = array(
            'h3' => esc_html__('Heading 3 (h3)', 'ai-share-summarize'),
            'h4' => esc_html__('Heading 4 (h4)', 'ai-share-summarize'),
            'h5' => esc_html__('Heading 5 (h5)', 'ai-share-summarize'),
            'h6' => esc_html__('Heading 6 (h6)', 'ai-share-summarize'),
            'span' => esc_html__('Span (plain text)', 'ai-share-summarize')
        );
        
        echo '<p class="description">' . esc_html__('Select the HTML element for the title:', 'ai-share-summarize') . '</p>';
        
        foreach ($styles as $key => $label) {
            $checked = ($style === $key) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="radio" name="ayudawp_aiss_options[title_style]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    ' . esc_html($label) . '
                  </label>';
        }
    }
    
    public function ayudawp_button_order_callback() {
        $options = get_option('ayudawp_aiss_options');
        $order = isset($options['button_order']) ? $options['button_order'] : 'ayudawp_ai_first';
        
        $orders = array(
            'ayudawp_social_first' => esc_html__('Social media first', 'ai-share-summarize'),
            'ayudawp_ai_first' => esc_html__('AIs first', 'ai-share-summarize'),
            'ayudawp_mixed' => esc_html__('Mixed', 'ai-share-summarize')
        );
        
        foreach ($orders as $key => $label) {
            $checked = ($order === $key) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="radio" name="ayudawp_aiss_options[button_order]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    ' . esc_html($label) . '
                  </label>';
        }
    }
    
    public function ayudawp_button_alignment_callback() {
        $options = get_option('ayudawp_aiss_options');
        $alignment = isset($options['button_alignment']) ? $options['button_alignment'] : 'left';
        
        $alignments = array(
            'left' => esc_html__('Left (default)', 'ai-share-summarize'),
            'center' => esc_html__('Centered', 'ai-share-summarize')
        );
        
        foreach ($alignments as $key => $label) {
            $checked = ($alignment === $key) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="radio" name="ayudawp_aiss_options[button_alignment]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    ' . esc_html($label) . '
                  </label>';
        }
        
        echo '<p class="description" style="margin-top: 10px;">' . esc_html__('This setting does not affect mobile devices, where buttons adapt automatically for better usability.', 'ai-share-summarize') . '</p>';
    }
    
    public function ayudawp_button_colors_callback() {
        $options = get_option('ayudawp_aiss_options');
        $style = isset($options['button_colors']) ? $options['button_colors'] : 'brand';
        
        $styles = array(
            'default' => esc_html__('Default colors', 'ai-share-summarize'),
            'brand' => esc_html__('Brand colors', 'ai-share-summarize'),
            'minimal' => esc_html__('Minimal', 'ai-share-summarize'),
            'dark' => esc_html__('For dark backgrounds', 'ai-share-summarize'),
            'icons-only' => esc_html__('Icons only', 'ai-share-summarize')
        );
        
        foreach ($styles as $key => $label) {
            $checked = ($style === $key) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="radio" name="ayudawp_aiss_options[button_colors]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    ' . esc_html($label) . '
                  </label>';
        }
        
        echo '<p class="description">' . esc_html__('Select the visual style for the buttons. Icons only style shows only icons without text.', 'ai-share-summarize') . '</p>';
    }
    
    public function ayudawp_show_icons_callback() {
        $options = get_option('ayudawp_aiss_options');
        $show_icons = isset($options['show_icons']) ? $options['show_icons'] : false;
        
        ?>
        <label>
            <input type="checkbox" name="ayudawp_aiss_options[show_icons]" value="1" <?php checked($show_icons, true); ?>>
            <?php esc_html_e('Add icons to buttons', 'ai-share-summarize'); ?>
        </label>
        <p class="description"><?php esc_html_e('Show icons alongside text in buttons (does not apply to "Icons only" style).', 'ai-share-summarize'); ?></p>
        <?php
    }
    
    public function ayudawp_icon_style_callback() {
        $options = get_option('ayudawp_aiss_options');
        $icon_style = isset($options['icon_style']) ? $options['icon_style'] : 'circular';
        
        $styles = array(
            'square' => esc_html__('Square corners', 'ai-share-summarize'),
            'circular' => esc_html__('Circular', 'ai-share-summarize')
        );
        
        echo '<p class="description">' . esc_html__('Select the corner style for icons-only buttons:', 'ai-share-summarize') . '</p>';
        
        foreach ($styles as $key => $label) {
            $checked = ($icon_style === $key) ? 'checked="checked"' : '';
            echo '<label style="display: block; margin-bottom: 5px;">
                    <input type="radio" name="ayudawp_aiss_options[icon_style]" value="' . esc_attr($key) . '" ' . esc_attr($checked) . '> 
                    ' . esc_html($label) . '
                  </label>';
        }
        
        echo '<p class="description" style="margin-top: 10px;">' . esc_html__('This setting only affects the "Icons only" button style.', 'ai-share-summarize') . '</p>';
    }
    
    public function ayudawp_seo_button_type_callback() {
        $options = get_option('ayudawp_aiss_options');
        $seo_type = isset($options['seo_button_type']) ? $options['seo_button_type'] : 'link';
        
        ?>
        <div class="ayudawp-seo-option recommended">
            <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <input type="radio" name="ayudawp_aiss_options[seo_button_type]" value="link" <?php checked($seo_type, 'link'); ?>>
                <strong><?php esc_html_e('Default <a> links with nofollow', 'ai-share-summarize'); ?></strong>
            </label>
            <div style="margin-left: 25px;">
                <p class="ayudawp-seo-pros">
                    + <?php esc_html_e('Already includes "nofollow" attribute (does not pass PageRank)', 'ai-share-summarize'); ?><br>
                    + <?php esc_html_e('Better user experience (right-click, middle-click)', 'ai-share-summarize'); ?><br>
                    + <?php esc_html_e('Works without JavaScript in some cases', 'ai-share-summarize'); ?><br>
                    + <?php esc_html_e('Industry standard', 'ai-share-summarize'); ?><br>
                    - <?php esc_html_e('Increase links count per page ', 'ai-share-summarize'); ?>
                    
                </p>
            </div>
        </div>
        
        <div class="ayudawp-seo-option">
            <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                <input type="radio" name="ayudawp_aiss_options[seo_button_type]" value="button" <?php checked($seo_type, 'button'); ?>>
                <strong><?php esc_html_e('SEO optimized <button> elements', 'ai-share-summarize'); ?></strong>
            </label>
            <div style="margin-left: 25px;">
                <p class="ayudawp-seo-pros">
                    + <?php esc_html_e('Not considered links by search engines', 'ai-share-summarize'); ?><br>
                    + <?php esc_html_e('Semantically more correct for actions', 'ai-share-summarize'); ?>
                </p>
                <p class="ayudawp-seo-cons">
                    - <?php esc_html_e('Users cannot copy link (right-click)', 'ai-share-summarize'); ?><br>
                    - <?php esc_html_e('Middle mouse button click does not work', 'ai-share-summarize'); ?><br>
                    - <?php esc_html_e('Requires JavaScript for all functionality', 'ai-share-summarize'); ?>
                </p>
            </div>
        </div>
        
        <div class="ayudawp-seo-note">
            <strong><?php esc_html_e('Note:', 'ai-share-summarize'); ?></strong>
            <?php esc_html_e('Default <a> links include the "nofollow" attribute, which means they do NOT pass PageRank to external sites. SEO impact of switching to buttons maybe minimal', 'ai-share-summarize'); ?>
        </div>
        <?php
    }
    
    public function ayudawp_delete_data_on_uninstall_callback() {
        $options = get_option('ayudawp_aiss_options');
        $delete_data = isset($options['delete_data_on_uninstall']) ? $options['delete_data_on_uninstall'] : false;
        
        ?>
        <div class="ayudawp-danger-zone">
            <label>
                <input type="checkbox" name="ayudawp_aiss_options[delete_data_on_uninstall]" value="1" <?php checked($delete_data, true); ?>>
                <?php esc_html_e('Delete all plugin data when plugin is deleted (uninstalled)', 'ai-share-summarize'); ?>
            </label>
            <p class="description ayudawp-warning">
                <strong><?php esc_html_e('Warning:', 'ai-share-summarize'); ?></strong> 
                <?php esc_html_e('If enabled, all plugin settings will be permanently deleted when you delete (not just deactivate) this plugin from WordPress.', 'ai-share-summarize'); ?>
            </p>
        </div>
        <?php
    }
}