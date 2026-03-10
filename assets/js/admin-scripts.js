/**
 * AI Share & Summarize - Admin Scripts
 *
 * Analytics dashboard: data loading, chart rendering, and table pagination.
 * Design adapted from VigIA plugin patterns.
 *
 * @package AiShareSummarize
 * @since 1.5.0
 */

/* global aissAdminData, Chart */

(function($) {
	'use strict';

	// Chart instance
	var timelineChart = null;

	// Current date range settings
	var currentDays = 30;
	var customDateFrom = null;
	var customDateTo = null;

	// Pagination for top platforms table
	var platformsDisplayed = 0;
	var platformsTotal = 0;
	var platformsPageSize = 10;

	// Pagination for top content table
	var contentDisplayed = 0;
	var contentTotal = 0;
	var contentPageSize = 10;

	// VigIA integration flag
	var vigiaActive = false;

	// Platform brand colors (from CSS)
	var platformColors = {
		'twitter':    '#000000',
		'linkedin':   '#0077b5',
		'facebook':   '#1877f2',
		'telegram':   '#26A5E4',
		'whatsapp':   '#25d366',
		'email':      '#6c757d',
		'raindrop':   '#0F66E3',
		'reddit':     '#FF4500',
		'bluesky':    '#0085FF',
		'line':       '#00C300',
		'mastodon':   '#6364FF',
		'threads':    '#000000',
		'pinterest':  '#BD081C',
		'claude':     '#D97757',
		'chatgpt':    '#10a37f',
		'google_ai':  '#E84430',
		'gemini':     '#8E75B2',
		'grok':       '#000000',
		'perplexity': '#20808D',
		'deepseek':   '#4D6BFE',
		'mistral':    '#F7D046',
		'copilot':    '#6264A7',
		'qwen':       '#615CED',
		'meta_ai':    '#0081FB'
	};

	// Platform type classification: 'ai' or 'social'
	var platformTypes = {
		'twitter':    'social',
		'linkedin':   'social',
		'facebook':   'social',
		'telegram':   'social',
		'whatsapp':   'social',
		'email':      'social',
		'raindrop':   'social',
		'reddit':     'social',
		'bluesky':    'social',
		'line':       'social',
		'mastodon':   'social',
		'threads':    'social',
		'pinterest':  'social',
		'claude':     'ai',
		'chatgpt':    'ai',
		'google_ai':  'ai',
		'gemini':     'ai',
		'grok':       'ai',
		'perplexity': 'ai',
		'deepseek':   'ai',
		'mistral':    'ai',
		'copilot':    'ai',
		'qwen':       'ai',
		'meta_ai':    'ai'
	};

	// Platform display names
	var platformLabels = {
		'twitter':    'X (Twitter)',
		'linkedin':   'LinkedIn',
		'facebook':   'Facebook',
		'telegram':   'Telegram',
		'whatsapp':   'WhatsApp',
		'email':      'Email',
		'raindrop':   'Raindrop',
		'reddit':     'Reddit',
		'bluesky':    'Bluesky',
		'line':       'LINE',
		'mastodon':   'Mastodon',
		'threads':    'Threads',
		'pinterest':  'Pinterest',
		'claude':     'Claude',
		'chatgpt':    'ChatGPT',
		'google_ai':  'Google AI',
		'gemini':     'Gemini',
		'grok':       'Grok',
		'perplexity': 'Perplexity',
		'deepseek':   'DeepSeek',
		'mistral':    'Mistral',
		'copilot':    'Copilot',
		'qwen':       'Qwen',
		'meta_ai':    'Meta AI'
	};

	/**
	 * Initialize on document ready
	 */
	$(document).ready(function() {

		// Initialize color picker fields (v1.6.0).
		if ($.fn.wpColorPicker) {
			$('.ayudawp-color-field').wpColorPicker();
		}

		// Toggle custom colors visibility when style changes (v1.6.0).
		$('input[name="ayudawp_aiss_options[button_colors]"]').on('change', function() {
			if ($(this).val() === 'custom') {
				$('#ayudawp-custom-colors').show();
			} else {
				$('#ayudawp-custom-colors').hide();
			}
		});

		// Init jQuery UI Sortable for both group lists (v1.6.0).
		if ($.fn.sortable) {
			$('.ayudawp-sortable-list').sortable({
				axis: 'y',
				cursor: 'grabbing',
				handle: '.dashicons-menu',
				placeholder: 'ayudawp-sortable-placeholder',
				opacity: 0.7
			});
		}

		// Delete all analytics data handler (settings tab).
		$('#ayudawp-aiss-delete-all-data').on('click', function() {
			var confirmMsg = (typeof aissAdminData !== 'undefined' && aissAdminData.strings.confirmDeleteAll)
				? aissAdminData.strings.confirmDeleteAll
				: 'Are you sure you want to delete ALL analytics data? This action cannot be undone.';

			if (!confirm(confirmMsg)) {
				return;
			}

			var $btn = $(this);
			var originalText = $btn.text();
			var deletingText = (typeof aissAdminData !== 'undefined' && aissAdminData.strings.deleting)
				? aissAdminData.strings.deleting
				: 'Deleting...';

			$btn.prop('disabled', true).text(deletingText);

			$.ajax({
				url: aissAdminData.ajaxUrl,
				method: 'POST',
				data: {
					action: 'ayudawp_aiss_delete_all_data',
					nonce: aissAdminData.nonce
				},
				success: function(response) {
					if (response.success) {
						var successMsg = aissAdminData.strings.deleteSuccess || 'All analytics data has been deleted.';
						$btn.text(successMsg);
						setTimeout(function() {
							$btn.prop('disabled', false).text(originalText);
						}, 3000);
					} else {
						var errorMsg = aissAdminData.strings.deleteError || 'Error deleting data.';
						$btn.prop('disabled', false).text(originalText);
						alert(errorMsg);
					}
				},
				error: function() {
					var errorMsg = aissAdminData.strings.deleteError || 'Error deleting data.';
					$btn.prop('disabled', false).text(originalText);
					alert(errorMsg);
				}
			});
		});

		// Only run analytics logic if on analytics tab.
		if ($('#aiss-timeline-chart').length === 0) {
			return;
		}

		// Load initial data
		loadAllData();

		// Date range change handler
		$('#aiss-date-range').on('change', function() {
			var value = $(this).val();

			if (value === 'custom') {
				$('#aiss-custom-dates').show();
			} else {
				$('#aiss-custom-dates').hide();
				customDateFrom = null;
				customDateTo = null;
				currentDays = parseInt(value, 10);
				loadAllData();
			}
		});

		// Custom date apply handler
		$('#aiss-apply-custom-dates').on('click', function() {
			customDateFrom = $('#aiss-date-from').val();
			customDateTo = $('#aiss-date-to').val();

			if (customDateFrom && customDateTo) {
				currentDays = 'custom';
				loadAllData();
			}
		});

		// Load more handlers
		$('#aiss-platforms-load-more').on('click', loadMorePlatforms);
		$('#aiss-content-load-more').on('click', loadMoreContent);

		// Export CSV handler
		$('#aiss-export-csv').on('click', aissExportCsv);

		// VigIA tip dismiss handler
		$(document).on('click', '.aiss-vigia-tip .notice-dismiss', function() {
			$.ajax({
				url: aissAdminData.ajaxUrl,
				method: 'POST',
				data: {
					action: 'aiss_dismiss_vigia_tip',
					nonce: aissAdminData.nonce
				}
			});
		});
	});

	/**
	 * Get period text for section indicators
	 *
	 * @return {string}
	 */
	function getPeriodText() {
		if (currentDays === 'custom' && customDateFrom && customDateTo) {
			var fromDate = new Date(customDateFrom + 'T00:00:00');
			var toDate = new Date(customDateTo + 'T00:00:00');
			var options = { day: 'numeric', month: 'short', year: 'numeric' };
			return fromDate.toLocaleDateString(undefined, options) + ' - ' + toDate.toLocaleDateString(undefined, options);
		} else if (currentDays === 0) {
			return aissAdminData.strings.allTime || 'All time';
		} else if (currentDays === 1) {
			return aissAdminData.strings.today || 'Today';
		} else {
			var template = aissAdminData.strings.lastDays || 'Last %d days';
			return template.replace('%d', currentDays);
		}
	}

	/**
	 * Update period indicators in section titles
	 */
	function updatePeriodIndicators() {
		var periodText = getPeriodText();
		$('#aiss-timeline-period').text(periodText);
		$('#aiss-platforms-period').text(periodText);
		$('#aiss-content-period').text(periodText);
	}

	/**
	 * Load all data sections
	 */
	function loadAllData() {
		updatePeriodIndicators();
		loadStats();
		loadTimeline();
		loadPlatforms();
		loadContent();
	}

	/**
	 * Make REST API request
	 *
	 * @param {string}   endpoint API endpoint.
	 * @param {Object}   params   Additional parameters.
	 * @param {Function} callback Success callback.
	 */
	function apiRequest(endpoint, params, callback) {
		var data = params || {};

		if (currentDays === 'custom' && customDateFrom && customDateTo) {
			data.start_date = customDateFrom;
			data.end_date = customDateTo;
		} else {
			data.days = currentDays;
		}

		$.ajax({
			url: aissAdminData.restUrl + endpoint,
			method: 'GET',
			data: data,
			beforeSend: function(xhr) {
				xhr.setRequestHeader('X-WP-Nonce', aissAdminData.restNonce);
			},
			success: callback,
			error: function() {
				/* eslint-disable-next-line no-console */
				console.error('AISS API request failed:', endpoint);
			}
		});
	}

	/**
	 * Load statistics cards
	 */
	function loadStats() {
		apiRequest('stats', {}, function(data) {
			$('#aiss-total-clicks').text(formatNumber(data.total_clicks));
			$('#aiss-unique-platforms').text(formatNumber(data.unique_platforms));
			$('#aiss-unique-posts').text(formatNumber(data.unique_posts));
		});
	}

	/**
	 * Load and render timeline chart (breakdown by platform)
	 */
	function loadTimeline() {
		apiRequest('timeline-by-platform', {}, function(data) {
			renderTimelineChart(data);
		});
	}

	/**
	 * Render timeline chart with one line per platform
	 *
	 * @param {Array} data Flat array of { date, platform, click_count }.
	 */
	function renderTimelineChart(data) {
		var ctx = document.getElementById('aiss-timeline-chart');
		if (!ctx) {
			return;
		}

		if (timelineChart) {
			timelineChart.destroy();
		}

		// Empty state.
		if (!data || data.length === 0) {
			// Render an empty chart so the canvas is still visible.
			timelineChart = new Chart(ctx, {
				type: 'line',
				data: { labels: [], datasets: [] },
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: { legend: { display: false } }
				}
			});
			return;
		}

		// Collect unique sorted dates and platforms.
		var dateSet     = {};
		var platformSet = {};

		data.forEach(function(row) {
			dateSet[row.date]         = true;
			platformSet[row.platform] = true;
		});

		var dates     = Object.keys(dateSet).sort();
		var platforms = Object.keys(platformSet);

		// Build lookup: platform -> date -> count.
		var lookup = {};
		data.forEach(function(row) {
			if (!lookup[row.platform]) {
				lookup[row.platform] = {};
			}
			lookup[row.platform][row.date] = parseInt(row.click_count, 10);
		});

		// Sort platforms by total clicks descending (limits clutter).
		platforms.sort(function(a, b) {
			var totalA = Object.values(lookup[a]).reduce(function(s, v) { return s + v; }, 0);
			var totalB = Object.values(lookup[b]).reduce(function(s, v) { return s + v; }, 0);
			return totalB - totalA;
		});

		// Show only the top platforms if there are many; label the rest "Other".
		var maxLines    = 8;
		var topPlatforms = platforms.slice(0, maxLines);

		// Build datasets.
		var datasets = topPlatforms.map(function(platform) {
			var color  = platformColors[platform] || '#999999';
			var values = dates.map(function(date) {
				return lookup[platform][date] || 0;
			});

			return {
				label:           platformLabels[platform] || platform,
				data:            values,
				borderColor:     color,
				backgroundColor: color,
				borderWidth:     2,
				tension:         0.3,
				pointRadius:     dates.length > 60 ? 0 : 3,
				pointHoverRadius: 5,
				fill:            false
			};
		});

		timelineChart = new Chart(ctx, {
			type: 'line',
			data: {
				labels:   dates,
				datasets: datasets
			},
			options: {
				responsive:          true,
				maintainAspectRatio: false,
				interaction: {
					mode:      'index',
					intersect: false
				},
				plugins: {
					legend: {
						display:  topPlatforms.length > 1,
						position: 'bottom',
						labels: {
							boxWidth:  10,
							boxHeight: 10,
							padding:   16,
							usePointStyle: true,
							pointStyle: 'circle'
						}
					},
					tooltip: {
						callbacks: {
							title: function(context) {
								var dateStr = dates[context[0].dataIndex];
								var dateObj = new Date(dateStr + 'T00:00:00');
								return dateObj.toLocaleDateString(undefined, {
									weekday: 'short',
									year:    'numeric',
									month:   'short',
									day:     'numeric'
								});
							}
						}
					}
				},
				scales: {
					x: {
						grid: { display: false },
						ticks: {
							maxTicksLimit: 12,
							callback: function(value, index) {
								var dateStr = dates[index];
								if (!dateStr) {
									return '';
								}
								var dateObj = new Date(dateStr + 'T00:00:00');
								return dateObj.toLocaleDateString(undefined, {
									month: 'short',
									day:   'numeric'
								});
							}
						}
					},
					y: {
						beginAtZero: true,
						ticks: { precision: 0 }
					}
				}
			}
		});
	}

	/* ===== Top platforms table ===== */

	/**
	 * Load top platforms table
	 */
	function loadPlatforms() {
		var $tbody = $('#aiss-platforms-table tbody');
		$tbody.html('<tr><td colspan="3" class="aiss-loading">' + (aissAdminData.strings.loading || 'Loading...') + '</td></tr>');

		platformsDisplayed = 0;

		apiRequest('platforms', { limit: platformsPageSize, offset: 0 }, function(response) {
			var data = response.items || [];
			platformsTotal = response.total || data.length;

			if (data.length === 0) {
				$tbody.html('<tr><td colspan="3" class="aiss-loading">' + (aissAdminData.strings.noData || 'No data yet.') + '</td></tr>');
				updatePlatformsPagination();
				return;
			}

			var html = '';
			data.forEach(function(row) {
				html += renderPlatformRow(row);
			});

			$tbody.html(html);
			platformsDisplayed = data.length;
			updatePlatformsPagination();
		});
	}

	/**
	 * Load more platforms
	 */
	function loadMorePlatforms() {
		var $button = $('#aiss-platforms-load-more');
		$button.prop('disabled', true).text(aissAdminData.strings.loading || 'Loading...');

		apiRequest('platforms', { limit: platformsPageSize, offset: platformsDisplayed }, function(response) {
			var data = response.items || [];

			if (data.length > 0) {
				var $tbody = $('#aiss-platforms-table tbody');
				data.forEach(function(row) {
					$tbody.append(renderPlatformRow(row));
				});
				platformsDisplayed += data.length;
			}

			$button.prop('disabled', false).text(aissAdminData.strings.loadMore || 'Load more');
			updatePlatformsPagination();
		});
	}

	/**
	 * Render a single platform row
	 *
	 * @param {Object} row Platform data with platform and click_count.
	 * @return {string} HTML row.
	 */
	function renderPlatformRow(row) {
		var platform = row.platform;
		var label = platformLabels[platform] || platform;
		var color = platformColors[platform] || '#999999';
		var type = platformTypes[platform] || 'social';
		var typeIcon = type === 'ai' ? 'dashicons-lightbulb' : 'dashicons-share';
		var typeLabel = type === 'ai' ? (aissAdminData.strings.typeAI || 'AI') : (aissAdminData.strings.typeSocial || 'Social');
		var typeCss = 'aiss-type-badge aiss-type-' + type;

		var html = '<tr>';
		html += '<td><span class="aiss-platform-name">';
		html += '<span class="aiss-platform-dot" style="background-color:' + color + '"></span>';
		html += escapeHtml(label);
		html += '</span></td>';
		html += '<td class="aiss-col-type"><span class="' + typeCss + '">';
		html += '<span class="dashicons ' + typeIcon + '"></span>';
		html += escapeHtml(typeLabel);
		html += '</span></td>';
		html += '<td class="num">' + formatNumber(row.click_count) + '</td>';
		html += '</tr>';

		return html;
	}

	/**
	 * Update platforms pagination display
	 */
	function updatePlatformsPagination() {
		var $pagination = $('#aiss-platforms-pagination');
		var $button = $('#aiss-platforms-load-more');
		var $count = $('#aiss-platforms-count');

		if (platformsDisplayed >= platformsTotal || platformsTotal === 0) {
			$button.hide();
		} else {
			$button.show();
		}

		if (platformsTotal > 0) {
			var showingText = aissAdminData.strings.showingOf || 'Showing %1$s of %2$s';
			$count.text(showingText.replace('%1$s', platformsDisplayed).replace('%2$s', platformsTotal)).show();
			$pagination.addClass('show');
		} else {
			$pagination.removeClass('show');
		}
	}

	/* ===== Top content table ===== */

	/**
	 * Load top content table
	 */
	function loadContent() {
		var colCount = vigiaActive ? 4 : 3;
		var $tbody = $('#aiss-content-table tbody');
		$tbody.html('<tr><td colspan="' + colCount + '" class="aiss-loading">' + (aissAdminData.strings.loading || 'Loading...') + '</td></tr>');

		contentDisplayed = 0;

		apiRequest('content', { limit: contentPageSize, offset: 0 }, function(response) {
			var data = response.items || [];
			contentTotal = response.total || data.length;
			vigiaActive = response.vigia_active || false;
			var crawlData = response.crawl_data || {};

			if (data.length === 0) {
				$tbody.html('<tr><td colspan="' + colCount + '" class="aiss-loading">' + (aissAdminData.strings.noData || 'No data yet.') + '</td></tr>');
				updateContentPagination();
				return;
			}

			// Update table header if VigIA status changed
			updateContentTableHeader();

			var html = '';
			data.forEach(function(row) {
				html += renderContentRow(row, crawlData);
			});

			$tbody.html(html);
			contentDisplayed = data.length;
			updateContentPagination();
		});
	}

	/**
	 * Update content table header based on VigIA status
	 */
	function updateContentTableHeader() {
		var $thead = $('#aiss-content-table thead tr');
		var hasAiCol = $thead.find('th').length > 3;

		if (vigiaActive && !hasAiCol) {
			$thead.append('<th class="num">' + (aissAdminData.strings.aiCrawls || 'AI Crawls') + '</th>');
		} else if (!vigiaActive && hasAiCol) {
			$thead.find('th:last').remove();
		}
	}

	/**
	 * Load more content
	 */
	function loadMoreContent() {
		var $button = $('#aiss-content-load-more');
		$button.prop('disabled', true).text(aissAdminData.strings.loading || 'Loading...');

		apiRequest('content', { limit: contentPageSize, offset: contentDisplayed }, function(response) {
			var data = response.items || [];
			var crawlData = response.crawl_data || {};

			if (data.length > 0) {
				var $tbody = $('#aiss-content-table tbody');
				data.forEach(function(row) {
					$tbody.append(renderContentRow(row, crawlData));
				});
				contentDisplayed += data.length;
			}

			$button.prop('disabled', false).text(aissAdminData.strings.loadMore || 'Load more');
			updateContentPagination();
		});
	}

	/**
	 * Render a single content row
	 *
	 * @param {Object} row       Content data with post_id, post_title, click_count.
	 * @param {Object} crawlData VigIA crawl data keyed by post_id.
	 * @return {string} HTML row.
	 */
	function renderContentRow(row, crawlData) {
		var title = row.post_title || '(#' + row.post_id + ')';
		var truncTitle = title.length > 50 ? title.substring(0, 50) + '...' : title;
		var editUrl = aissAdminData.adminUrl + 'post.php?post=' + row.post_id + '&action=edit';

		var html = '<tr>';
		html += '<td title="' + escapeHtml(title) + '">';
		html += '<strong>' + escapeHtml(truncTitle) + '</strong>';
		html += ' <a href="' + editUrl + '" class="aiss-edit-link" target="_blank" rel="noopener noreferrer">';
		html += aissAdminData.strings.edit || 'Edit';
		html += '</a>';
		html += '</td>';
		html += '<td class="num aiss-col-id">' + row.post_id + '</td>';
		html += '<td class="num">' + formatNumber(row.click_count) + '</td>';

		if (vigiaActive) {
			var crawls = crawlData[row.post_id] || 0;
			html += '<td class="num">' + formatNumber(crawls) + '</td>';
		}

		html += '</tr>';

		return html;
	}

	/**
	 * Update content pagination display
	 */
	function updateContentPagination() {
		var $pagination = $('#aiss-content-pagination');
		var $button = $('#aiss-content-load-more');
		var $count = $('#aiss-content-count');

		if (contentDisplayed >= contentTotal || contentTotal === 0) {
			$button.hide();
		} else {
			$button.show();
		}

		if (contentTotal > 0) {
			var showingText = aissAdminData.strings.showingOf || 'Showing %1$s of %2$s';
			$count.text(showingText.replace('%1$s', contentDisplayed).replace('%2$s', contentTotal)).show();
			$pagination.addClass('show');
		} else {
			$pagination.removeClass('show');
		}
	}

	/* ===== Helpers ===== */

	/**
	 * Format number with locale separators
	 *
	 * @param {number|string} num Number to format.
	 * @return {string} Formatted number.
	 */
	function formatNumber(num) {
		return parseInt(num, 10).toLocaleString();
	}

	/**
	 * Escape HTML entities
	 *
	 * @param {string} text Text to escape.
	 * @return {string} Escaped text.
	 */
	function escapeHtml(text) {
		var div = document.createElement('div');
		div.textContent = text;
		return div.innerHTML;
	}

	/**
	 * Export analytics data as CSV file
	 *
	 * Calls the /export REST endpoint with the current date filter,
	 * builds the CSV client-side, and triggers a file download.
	 */
	function aissExportCsv() {
		var $btn = $('#aiss-export-csv');
		var originalText = $btn.text();

		$btn.prop('disabled', true).text(aissAdminData.strings.loading || 'Loading...');

		apiRequest('export', {}, function(response) {
			if (!response || !response.rows || response.rows.length === 0) {
				alert(aissAdminData.strings.noData || 'No data yet.');
				$btn.prop('disabled', false).text(originalText);
				return;
			}

			var rows = response.rows;
			var startDate = response.start_date || '';
			var endDate = response.end_date || '';

			// CSV title row: site name - plugin - date range
			var siteName = aissAdminData.siteName || '';
			var csvTitle = siteName + ' - AI Share & Summarize Analytics - ' + startDate + ' to ' + endDate;
			var csvLines = [];
			csvLines.push(csvEscapeField(csvTitle));
			csvLines.push(''); // blank line before column headers

			// Column headers
			csvLines.push([
				'Date',
				'Platform',
				'Type',
				'Post Title',
				'Post URL',
				'Clicks'
			].map(csvEscapeField).join(','));

			// CSV rows
			rows.forEach(function(row) {
				var platform = row.platform || '';
				var type = platformTypes[platform] === 'ai' ? 'AI' : 'Social';

				csvLines.push([
					row.date || '',
					platform,
					type,
					row.post_title || '',
					row.post_url || '',
					row.clicks || 0
				].map(csvEscapeField).join(','));
			});

			var csvContent = '\uFEFF' + csvLines.join('\r\n'); // BOM for Excel UTF-8 compatibility
			var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
			var filename = 'aiss-analytics-' + startDate + '-' + endDate + '.csv';

			// Trigger download
			var link = document.createElement('a');
			if (typeof link.download !== 'undefined') {
				var url = URL.createObjectURL(blob);
				link.setAttribute('href', url);
				link.setAttribute('download', filename);
				link.style.visibility = 'hidden';
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
				URL.revokeObjectURL(url);
			} else {
				// Fallback for IE11
				window.navigator.msSaveBlob(blob, filename);
			}

			$btn.prop('disabled', false).text(originalText);
		});

		// Re-enable button on API error (apiRequest logs to console)
		setTimeout(function() {
			if ($btn.prop('disabled')) {
				$btn.prop('disabled', false).text(originalText);
			}
		}, 15000);
	}

	/**
	 * Escape a field value for CSV output
	 *
	 * Wraps the value in double quotes and escapes internal double quotes.
	 *
	 * @param {string|number} value Field value.
	 * @return {string} Escaped CSV field.
	 */
	function csvEscapeField(value) {
		var str = String(value);
		if (str.indexOf(',') !== -1 || str.indexOf('"') !== -1 || str.indexOf('\n') !== -1) {
			str = '"' + str.replace(/"/g, '""') + '"';
		}
		return str;
	}

})(jQuery);