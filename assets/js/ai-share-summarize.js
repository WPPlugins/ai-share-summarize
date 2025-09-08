/**
 * AI Share & Summarize Plugin - JavaScript
 * Funcionalidad para los botones de compartir y resumir con IA
 * Version: 1.0.5
 */

jQuery(document).ready(function($) {
    
    /**
     * Función para copiar texto al portapapeles
     * Soporta navegadores modernos y fallback para navegadores antiguos
     */
    function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            // Método moderno usando Clipboard API
            return navigator.clipboard.writeText(text);
        } else {
            // Fallback para navegadores antiguos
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
     * Manejar clics en los botones de compartir
     */
    $(".ayudawp-share-btn").on("click", function(e) {
        var $this = $(this);
        var url = $this.attr("href");
        
        // Caso especial para Google AI - copiar prompt y abrir Gemini
        if ($this.hasClass("google-ai")) {
            e.preventDefault();
            
            // Extraer el prompt de la URL
            var urlParams = new URLSearchParams(url.split("?")[1] || "");
            var prompt = urlParams.get("prompt") || "";
            
            if (prompt) {
                copyToClipboard(decodeURIComponent(prompt)).then(function() {
                    // Mostrar notificación temporal (opcional)
                    showNotification("Prompt copied to clipboard!", "success");
                    
                    // Abrir Google Gemini después de un pequeño delay
                    setTimeout(function() {
                        window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
                    }, 500);
                }).catch(function() {
                    // Si falla la copia, abrir Gemini de todas formas
                    console.warn("Failed to copy to clipboard, opening Gemini anyway");
                    window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
                });
            } else {
                // Si no hay prompt, solo abrir Gemini
                window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
            }
            return false;
        }
        
        // Para redes sociales, abrir en popup centrado
        if ($this.hasClass("twitter") || 
            $this.hasClass("linkedin") || 
            $this.hasClass("facebook") || 
            $this.hasClass("telegram")) {
            
            e.preventDefault();
            
            // Calcular posición centrada para el popup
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
        
        // Para otras IAs y servicios, dejar que se abra en nueva pestaña normalmente
        // (WhatsApp, Email, Raindrop, Claude, ChatGPT, Grok, Perplexity)
    });
    
    /**
     * Tooltip especial para Google AI al hacer hover
     */
    $(".ayudawp-share-btn.google-ai").hover(
        function() {
            var $this = $(this);
            var tooltip = $('<div class="ayudawp-tooltip-hover">Copy prompt and open Google Gemini</div>');
            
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
            
            // Animación suave del botón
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
     * Animación suave al hacer hover para otros botones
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
     * Función para mostrar notificaciones temporales (opcional)
     * Se puede usar para feedback visual al usuario
     */
    function showNotification(message, type) {
        // Solo mostrar si no existe ya una notificación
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
        
        // Animar entrada
        setTimeout(function() {
            notification.css({
                opacity: "1",
                transform: "translateX(0)"
            });
        }, 100);
        
        // Animar salida después de 3 segundos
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
     * Mejorar accesibilidad con navegación por teclado
     */
    $(".ayudawp-share-btn").on("keydown", function(e) {
        // Activar con Enter o Espacio
        if (e.keyCode === 13 || e.keyCode === 32) {
            e.preventDefault();
            $(this).click();
        }
    });
    
    /**
     * Añadir indicador de carga para botones que abren servicios externos
     */
    $(".ayudawp-share-btn").on("click", function() {
        var $this = $(this);
        
        // Añadir clase de carga temporalmente
        $this.addClass("ayudawp-loading");
        
        setTimeout(function() {
            $this.removeClass("ayudawp-loading");
        }, 1000);
    });
    
});