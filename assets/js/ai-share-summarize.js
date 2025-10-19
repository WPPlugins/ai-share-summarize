/**
 * AI Share & Summarize Plugin - JavaScript
 * Advanced functionality for tooltips, hover effects and responsive behavior
 * Version: 1.2.0
 * Note: Basic click functionality handled by inline script in class-frontend.php
 */

jQuery(document).ready(function($) {
    
    /**
     * Special tooltip for Gemini on hover (copy & paste behavior)
     */
    function attachGeminiTooltip() {
        $(".ayudawp-share-btn.gemini, .ayudawp-share-btn[data-platform='gemini']").hover(
            function() {
                var $this = $(this);
                var isIconsOnly = $this.closest('.ayudawp-share-buttons').hasClass('icons-only');
                var tooltipText = isIconsOnly ? 
                    (ayudawpAissL10n.geminiTooltipShort || "Gemini: Copy prompt & open") : 
                    (ayudawpAissL10n.geminiTooltipLong || "Copy prompt and open Gemini");
                
                var tooltip = $('<div class="ayudawp-tooltip-hover">' + tooltipText + '</div>');
                
                tooltip.css({
                    position: "absolute",
                    background: "#333",
                    color: "#fff",
                    padding: "6px 10px",
                    borderRadius: "4px",
                    fontSize: "12px",
                    zIndex: "9999",
                    whiteSpace: "nowrap",
                    pointerEvents: "none",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
                });
                
                $("body").append(tooltip);
                
                var offset = $this.offset();
                tooltip.css({
                    top: offset.top - tooltip.outerHeight() - 8,
                    left: offset.left + ($this.outerWidth() / 2) - (tooltip.outerWidth() / 2)
                });
                
                $this.data("tooltip", tooltip);
                $this.css("transform", "translateY(-2px)");
            },
            function() {
                var $this = $(this);
                var tooltip = $this.data("tooltip");
                if (tooltip) {
                    tooltip.remove();
                    $this.removeData("tooltip");
                }
                $this.css("transform", "translateY(0)");
            }
        );
    }
    
    /**
     * Enhanced tooltips for icons-only mode
     */
    function attachIconsOnlyTooltips() {
        $(".ayudawp-share-buttons.icons-only .ayudawp-share-btn:not(.gemini):not([data-platform='gemini'])").hover(
            function() {
                var $this = $(this);
                var platform = this.getAttribute('data-platform');
                
                // Fallback platform detection from classes if no data-platform
                if (!platform) {
                    var classes = this.className.split(' ');
                    var platforms = ['twitter', 'linkedin', 'facebook', 'telegram', 'whatsapp', 'email', 'raindrop', 'claude', 'chatgpt', 'google-ai', 'grok', 'perplexity'];
                    for (var i = 0; i < platforms.length; i++) {
                        if (classes.indexOf(platforms[i]) !== -1) {
                            platform = platforms[i];
                            break;
                        }
                    }
                }
                
                if (platform) {
                    var platformNames = ayudawpAissL10n.platformNames || {
                        'twitter': 'X (Twitter)',
                        'linkedin': 'LinkedIn',
                        'facebook': 'Facebook',
                        'telegram': 'Telegram',
                        'whatsapp': 'WhatsApp',
                        'email': 'Email',
                        'raindrop': 'Raindrop',
                        'claude': 'Claude AI',
                        'chatgpt': 'ChatGPT',
                        'google_ai': 'Google AI',
                        'gemini': 'Gemini',
                        'grok': 'Grok',
                        'perplexity': 'Perplexity'
                    };
                    
                    var tooltipText = platformNames[platform] || platform;
                    var tooltip = $('<div class="ayudawp-tooltip-hover">' + tooltipText + '</div>');
                    
                    tooltip.css({
                        position: "absolute",
                        background: "#333",
                        color: "#fff",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "11px",
                        zIndex: "9999",
                        whiteSpace: "nowrap",
                        pointerEvents: "none",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
                    });
                    
                    $("body").append(tooltip);
                    
                    var offset = $this.offset();
                    tooltip.css({
                        top: offset.top - tooltip.outerHeight() - 6,
                        left: offset.left + ($this.outerWidth() / 2) - (tooltip.outerWidth() / 2)
                    });
                    
                    $this.data("tooltip", tooltip);
                }
            },
            function() {
                var $this = $(this);
                var tooltip = $this.data("tooltip");
                if (tooltip) {
                    tooltip.remove();
                    $this.removeData("tooltip");
                }
            }
        );
    }
    
    /**
     * Smooth hover animation for buttons (excluding Gemini which has its own handler)
     */
    $(document).on("mouseenter", ".ayudawp-share-btn:not(.gemini):not([data-platform='gemini'])", function() {
        $(this).css("transform", "translateY(-2px)");
    });
    
    $(document).on("mouseleave", ".ayudawp-share-btn:not(.gemini):not([data-platform='gemini'])", function() {
        $(this).css("transform", "translateY(0)");
    });
    
    /**
     * Improve accessibility with keyboard navigation
     */
    $(document).on("keydown", ".ayudawp-share-btn", function(e) {
        if (e.keyCode === 13 || e.keyCode === 32) {
            e.preventDefault();
            $(this).click();
        }
    });
    
    /**
     * Enhanced responsive behavior for icons-only mode
     */
    function handleResponsiveIconsOnly() {
        var $iconsOnlyContainers = $('.ayudawp-share-buttons.icons-only .ayudawp-buttons-container');
        
        $iconsOnlyContainers.each(function() {
            var $container = $(this);
            var $buttons = $container.find('.ayudawp-share-btn');
            var containerWidth = $container.width();
            var buttonWidth = 40;
            var gap = 10;
            var buttonsPerRow = Math.floor((containerWidth + gap) / (buttonWidth + gap));
            
            if ($(window).width() <= 480 && buttonsPerRow < $buttons.length) {
                $container.css({
                    'display': 'grid',
                    'grid-template-columns': 'repeat(auto-fit, minmax(36px, 1fr))',
                    'gap': '8px',
                    'max-width': '300px',
                    'margin': '0 auto'
                });
            } else {
                $container.css({
                    'display': 'flex',
                    'grid-template-columns': '',
                    'max-width': '',
                    'margin': ''
                });
            }
        });
    }
    
    /**
     * Initialize all advanced functionality
     */
    function initializeAdvancedFeatures() {
        attachGeminiTooltip();
        attachIconsOnlyTooltips();
        handleResponsiveIconsOnly();
    }
    
    // Initialize on document ready
    initializeAdvancedFeatures();
    
    // Handle window resize for responsive behavior
    $(window).on('resize', handleResponsiveIconsOnly);
    
    // Re-initialize when new content is added dynamically
    $(document).on('DOMNodeInserted', function(e) {
        if ($(e.target).hasClass('ayudawp-share-buttons') || $(e.target).find('.ayudawp-share-buttons').length > 0) {
            setTimeout(initializeAdvancedFeatures, 100);
        }
    });
    
});