/**
 * AI Share & Summarize Plugin - JavaScript
 * Functionality for share and AI summarize buttons
 * Version: 1.1.0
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
     * Get URL from element (works for both <a> and <button>)
     */
    function getElementUrl(element) {
        if (element.tagName.toLowerCase() === 'a') {
            return element.href;
        } else if (element.tagName.toLowerCase() === 'button') {
            return element.getAttribute('data-url');
        }
        return null;
    }
    
    /**
     * Get platform from element (works for both <a> and <button>)
     */
    function getElementPlatform(element) {
        if (element.tagName.toLowerCase() === 'button') {
            return element.getAttribute('data-platform');
        }
        // For <a> elements, extract from class
        var classes = element.className.split(' ');
        var platforms = ['twitter', 'linkedin', 'facebook', 'telegram', 'whatsapp', 'email', 'raindrop', 'claude', 'chatgpt', 'google-ai', 'grok', 'perplexity'];
        for (var i = 0; i < platforms.length; i++) {
            if (classes.indexOf(platforms[i]) !== -1) {
                return platforms[i];
            }
        }
        return null;
    }
    
    /**
     * Handle clicks on share buttons (unified for <a> and <button>)
     */
    function handleButtonClick(e) {
        var element = this;
        var $element = $(element);
        var url = getElementUrl(element);
        var platform = getElementPlatform(element);
        
        if (!url) {
            return true; // Let default behavior continue
        }
        
        // Special case for Google AI - copy prompt and open Gemini
        if (platform === 'google-ai' || $element.hasClass('google-ai')) {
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
        if (platform === 'twitter' || platform === 'linkedin' || platform === 'facebook' || platform === 'telegram' ||
            $element.hasClass('twitter') || $element.hasClass('linkedin') || $element.hasClass('facebook') || $element.hasClass('telegram')) {
            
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
            return false;
        }
        
        // For buttons, we need to manually open the URL for other platforms
        if (element.tagName.toLowerCase() === 'button') {
            e.preventDefault();
            window.open(url, "_blank", "noopener,noreferrer");
            return false;
        }
        
        // For other AIs and services in <a> tags, let them open normally
        // (WhatsApp, Email, Raindrop, Claude, ChatGPT, Grok, Perplexity)
        return true;
    }
    
    /**
     * Attach click handlers to both <a> and <button> elements
     */
    $(document).on("click", ".ayudawp-share-btn", handleButtonClick);
    
    /**
     * Special tooltip for Google AI on hover
     */
    function attachGoogleAiTooltip() {
        $(".ayudawp-share-btn.google-ai, .ayudawp-share-btn[data-platform='google-ai']").hover(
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
    }
    
    // Attach Google AI tooltips initially and on dynamic content
    attachGoogleAiTooltip();
    
    /**
     * Smooth hover animation for other buttons
     */
    $(document).on("mouseenter", ".ayudawp-share-btn:not(.google-ai):not([data-platform='google-ai'])", function() {
        $(this).css("transform", "translateY(-2px)");
    });
    
    $(document).on("mouseleave", ".ayudawp-share-btn:not(.google-ai):not([data-platform='google-ai'])", function() {
        $(this).css("transform", "translateY(0)");
    });
    
    /**
     * Enhanced tooltips for icons-only mode
     */
    function attachIconsOnlyTooltips() {
        $(".ayudawp-share-buttons.icons-only .ayudawp-share-btn:not(.google-ai):not([data-platform='google-ai'])").hover(
            function() {
                var $this = $(this);
                var platform = getElementPlatform(this);
                
                if (platform) {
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
    
    // Attach icons-only tooltips initially and on dynamic content
    attachIconsOnlyTooltips();
    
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
    $(document).on("keydown", ".ayudawp-share-btn", function(e) {
        // Activate with Enter or Space
        if (e.keyCode === 13 || e.keyCode === 32) {
            e.preventDefault();
            $(this).click();
        }
    });
    
    /**
     * Add loading indicator for buttons that open external services
     */
    $(document).on("click", ".ayudawp-share-btn", function() {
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
    
    // Re-attach event handlers for dynamically loaded content
    $(document).on('DOMNodeInserted', function(e) {
        if ($(e.target).hasClass('ayudawp-share-buttons') || $(e.target).find('.ayudawp-share-buttons').length > 0) {
            attachGoogleAiTooltip();
            attachIconsOnlyTooltips();
            handleResponsiveIconsOnly();
        }
    });
    
});