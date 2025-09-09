/**
 * AI Share & Summarize Plugin - JavaScript
 * Functionality for share and AI summarize buttons
 * Version: 1.0.9
 */

jQuery(document).ready(function($) {
    
    /**
     * Copy text to clipboard function
     * Supports modern browsers and fallback for older browsers
     */
    function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            // Modern method using Clipboard API
            return navigator.clipboard.writeText(text);
        } else {
            // Fallback for older browsers
            var textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            
            return new Promise((resolve, reject) => {
                try {
                    document.execCommand("copy") ? resolve() : reject();
                } catch (err) {
                    reject(err);
                } finally {
                    textArea.remove();
                }
            });
        }
    }
    
    /**
     * Handle clicks on share buttons
     */
    $(".ayudawp-share-btn").on("click", function(e) {
        var $this = $(this);
        var url = $this.attr("href");
        
        // Special case for Google AI - copy prompt and open Gemini
        if ($this.hasClass("google-ai")) {
            e.preventDefault();
            
            // Extract prompt from URL
            var urlParams = new URLSearchParams(url.split("?")[1] || "");
            var prompt = urlParams.get("prompt") || "";
            
            if (prompt) {
                copyToClipboard(decodeURIComponent(prompt)).then(function() {
                    // Show temporary notification - use translated text from PHP
                    var successMessage = ayudawpAissL10n.promptCopied || "Prompt copied to clipboard!";
                    showNotification(successMessage, "success");
                    
                    // Open Google Gemini after small delay
                    setTimeout(function() {
                        window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
                    }, 500);
                }).catch(function() {
                    // If copy fails, open Gemini anyway
                    console.warn("Failed to copy to clipboard, opening Gemini anyway");
                    window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
                });
            } else {
                // If no prompt, just open Gemini
                window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
            }
            return false;
        }
        
        // For social media, open in centered popup
        if ($this.hasClass("twitter") || 
            $this.hasClass("linkedin") || 
            $this.hasClass("facebook") || 
            $this.hasClass("telegram")) {
            
            e.preventDefault();
            
            // Calculate centered position for popup
            var width = 600;
            var height = 400;
            var left = (screen.width / 2) - (width / 2);
            var top = (screen.height / 2) - (height / 2);
            
            window.open(
                url, 
                "share", 
                "width=" + width + ",height=" + height + ",left=" + left + ",top=" + top + ",scrollbars=yes,resizable=yes"
            );
        }
        
        // For other AIs and services, let them open in new tab normally
        // (WhatsApp, Email, Raindrop, Claude, ChatGPT, Grok, Perplexity)
    });
    
    /**
     * Special tooltip for Google AI on hover
     */
    $(".ayudawp-share-btn.google-ai").hover(
        function() {
            var $this = $(this);
            var isIconsOnly = $this.closest('.ayudawp-share-buttons').hasClass('icons-only');
            // Use translated texts from PHP
            var tooltipText = isIconsOnly ? 
                (ayudawpAissL10n.googleAiTooltipShort || "Google AI: Copy prompt & open") : 
                (ayudawpAissL10n.googleAiTooltipLong || "Copy prompt and open Google Gemini");
            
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
            
            // Smooth button animation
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
    
    /**
     * Smooth hover animation for other buttons
     */
    $(".ayudawp-share-btn:not(.google-ai)").hover(
        function() {
            $(this).css("transform", "translateY(-2px)");
        },
        function() {
            $(this).css("transform", "translateY(0)");
        }
    );
    
    /**
     * Enhanced tooltips for icons-only mode
     */
    $(".ayudawp-share-buttons.icons-only .ayudawp-share-btn:not(.google-ai)").hover(
        function() {
            var $this = $(this);
            var buttonClasses = $this.attr('class').split(/\s+/);
            var platformClass = '';
            
            // Find the platform class
            var platforms = ['twitter', 'linkedin', 'facebook', 'telegram', 'whatsapp', 'email', 'raindrop', 'claude', 'chatgpt', 'grok', 'perplexity'];
            for (var i = 0; i < platforms.length; i++) {
                if ($this.hasClass(platforms[i])) {
                    platformClass = platforms[i];
                    break;
                }
            }
            
            if (platformClass) {
                // Use translated platform names from PHP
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
                    'grok': 'Grok',
                    'perplexity': 'Perplexity'
                };
                
                var tooltipText = platformNames[platformClass] || platformClass;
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
    
    /**
     * Function to show temporary notifications
     * Can be used for visual feedback to user
     */
    function showNotification(message, type) {
        // Only show if no notification already exists
        if ($(".ayudawp-notification").length > 0) {
            return;
        }
        
        var notification = $('<div class="ayudawp-notification ayudawp-notification-' + type + '">' + message + '</div>');
        
        notification.css({
            position: "fixed",
            top: "20px",
            right: "20px",
            background: type === "success" ? "#4CAF50" : "#f44336",
            color: "white",
            padding: "12px 20px",
            borderRadius: "4px",
            fontSize: "14px",
            zIndex: "9999",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            opacity: "0",
            transform: "translateX(100%)",
            transition: "all 0.3s ease"
        });
        
        $("body").append(notification);
        
        // Animate entrance
        setTimeout(function() {
            notification.css({
                opacity: "1",
                transform: "translateX(0)"
            });
        }, 100);
        
        // Animate exit after 3 seconds
        setTimeout(function() {
            notification.css({
                opacity: "0",
                transform: "translateX(100%)"
            });
            
            setTimeout(function() {
                notification.remove();
            }, 300);
        }, 3000);
    }
    
    /**
     * Improve accessibility with keyboard navigation
     */
    $(".ayudawp-share-btn").on("keydown", function(e) {
        // Activate with Enter or Space
        if (e.keyCode === 13 || e.keyCode === 32) {
            e.preventDefault();
            $(this).click();
        }
    });
    
    /**
     * Add loading indicator for buttons that open external services
     */
    $(".ayudawp-share-btn").on("click", function() {
        var $this = $(this);
        
        // Add loading class temporarily
        $this.addClass("ayudawp-loading");
        
        setTimeout(function() {
            $this.removeClass("ayudawp-loading");
        }, 1000);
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
            var buttonWidth = 40; // Base button width
            var gap = 10; // Gap between buttons
            var buttonsPerRow = Math.floor((containerWidth + gap) / (buttonWidth + gap));
            
            if ($(window).width() <= 480 && buttonsPerRow < $buttons.length) {
                // Switch to grid layout on very small screens
                $container.css({
                    'display': 'grid',
                    'grid-template-columns': 'repeat(auto-fit, minmax(36px, 1fr))',
                    'gap': '8px',
                    'max-width': '300px',
                    'margin': '0 auto'
                });
            } else {
                // Revert to flex layout
                $container.css({
                    'display': 'flex',
                    'grid-template-columns': '',
                    'max-width': '',
                    'margin': ''
                });
            }
        });
    }
    
    // Call on load and resize
    handleResponsiveIconsOnly();
    $(window).on('resize', handleResponsiveIconsOnly);
    
});