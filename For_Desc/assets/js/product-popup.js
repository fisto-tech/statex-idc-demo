/**
 * Statex IDC - Dynamic Product Video & PDF/SVG Popup Controller
 * Connects flipbook product buttons to backend media seamlessly
 */

(function () {
  'use strict';

  // API Endpoint (Relative to /For_Desc/ folder)
  const API_URL = '../api/public-product-media.php';

  // In-memory cache for fetched product media
  const productCache = {};

  // DOM Elements - Video Popup
  let videoDialog, videoPlayer, videoTitle, videoCategory, videoDownloadBtn, videoShareBtn, videoWhatsappBtn, videoEmptyState, videoMediaContainer, videoLoading;

  // Active product details
  let activeVideoProduct = null;

  // Helper: Format relative URL to absolute/accessible URL
  function getMediaFullUrl(relativePath) {
    if (!relativePath) return '';
    if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) return relativePath;
    // When running from /For_Desc/, relative path is ../relativePath
    return '../' + relativePath.replace(/^\/+/, '');
  }

  function getMediaAbsoluteUrl(relativePath) {
    const rel = getMediaFullUrl(relativePath);
    const a = document.createElement('a');
    a.href = rel;
    return a.href;
  }

  // Toast notification (mounts inside active top-layer dialog when open)
  function showToast(message) {
    let toast = document.getElementById('statexToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'statexToast';
      toast.className = 'statex-toast';
    }
    const host = document.querySelector('dialog.statex-popup-box[open]') || document.body;
    if (toast.parentNode !== host) {
      host.appendChild(toast);
    }
    toast.innerHTML = `<i class="fa-solid fa-circle-check text-emerald-400"></i> <span>${escapeHtml(message)}</span>`;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  function escapeHtml(text) {
    if (!text) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Fetch product media from backend
  async function fetchProductMedia(productNameOrId) {
    const key = String(productNameOrId).trim();
    if (productCache[key]) {
      return productCache[key];
    }

    try {
      const isId = !isNaN(productNameOrId) && parseInt(productNameOrId, 10) > 0;
      const url = isId 
        ? `${API_URL}?product_id=${encodeURIComponent(productNameOrId)}`
        : `${API_URL}?name=${encodeURIComponent(productNameOrId)}`;

      const res = await fetch(url);
      const data = await res.json();

      if (data.success && data.product) {
        // Cache only when a video is present so newly uploaded videos appear immediately
        if (data.product.video) {
          productCache[key] = data.product;
          productCache[data.product.product_name] = data.product;
          productCache[String(data.product.id)] = data.product;
        }
        return data.product;
      }
      return null;
    } catch (err) {
      console.error('Error fetching product media:', err);
      return null;
    }
  }

  // =========================================================
  // VIDEO POPUP MODAL
  // =========================================================
  window.openStatexVideoModal = async function (productNameOrId, displayTitle) {
    if (!productNameOrId) return;
    initDomElements();

    if (videoDialog && !videoDialog.open) {
      videoDialog.showModal();
    }

    // Set initial loading state
    videoTitle.textContent = displayTitle || productNameOrId;
    videoCategory.textContent = 'Loading...';
    videoLoading.classList.remove('hidden');
    videoMediaContainer.classList.add('hidden');
    videoEmptyState.classList.add('hidden');
    videoPlayer.pause();
    videoPlayer.src = '';

    const product = await fetchProductMedia(productNameOrId);
    videoLoading.classList.add('hidden');

    if (product) {
      activeVideoProduct = product;
      videoTitle.textContent = product.product_name;
      videoCategory.textContent = product.category_name || 'Statex Product';

      if (product.video && product.video.file_path) {
        const videoSrc = getMediaFullUrl(product.video.file_path);
        const cacheVersion = product.video.updated_at ? `?v=${encodeURIComponent(product.video.updated_at)}` : '';
        const absVideoUrl = getMediaAbsoluteUrl(product.video.file_path);

        videoPlayer.src = videoSrc + cacheVersion;
        videoPlayer.load();

        // Setup Download Button
        if (videoDownloadBtn) {
          videoDownloadBtn.href = videoSrc;
          videoDownloadBtn.setAttribute('download', product.video.original_name || `${product.product_name}.mp4`);
          videoDownloadBtn.classList.remove('hidden');
        }

        // Setup WhatsApp Link (if present)
        if (videoWhatsappBtn) {
          const waText = `Hello Statex, I am interested in ${product.product_name} and would like to watch the video:\n${absVideoUrl}`;
          videoWhatsappBtn.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
          videoWhatsappBtn.classList.remove('hidden');
        }

        // Setup Share Button (redirect to WhatsApp with video link)
        if (videoShareBtn) {
          videoShareBtn.classList.remove('hidden');
          videoShareBtn.onclick = () => {
            const waVideoText = `Check out this video for ${product.product_name}:\n${absVideoUrl}`;
            window.open(`https://wa.me/?text=${encodeURIComponent(waVideoText)}`, '_blank', 'noopener,noreferrer');
          };
        }

        videoMediaContainer.classList.remove('hidden');
        videoEmptyState.classList.add('hidden');

        // Attempt autoplay
        videoPlayer.play().catch(() => {});
      } else {
        // No video uploaded yet
        videoMediaContainer.classList.add('hidden');
        videoEmptyState.classList.remove('hidden');
        if (videoDownloadBtn) videoDownloadBtn.classList.add('hidden');
        if (videoShareBtn) videoShareBtn.classList.add('hidden');
        if (videoWhatsappBtn) videoWhatsappBtn.classList.add('hidden');
      }
    } else {
      videoTitle.textContent = displayTitle || productNameOrId;
      videoCategory.textContent = 'Statex Instrument';
      videoMediaContainer.classList.add('hidden');
      videoEmptyState.classList.remove('hidden');
      if (videoDownloadBtn) videoDownloadBtn.classList.add('hidden');
      if (videoShareBtn) videoShareBtn.classList.add('hidden');
      if (videoWhatsappBtn) videoWhatsappBtn.classList.add('hidden');
    }
  };

  window.closeStatexVideoModal = function () {
    if (videoDialog && videoDialog.open) {
      videoDialog.close();
    }
    if (videoPlayer) {
      videoPlayer.pause();
      videoPlayer.src = '';
    }
  };

  // Expose toast notification globally
  window.showStatexToast = showToast;

  // =========================================================
  // SVG / IMAGE POPUP MODAL (Full Height & Circular Actions)
  // =========================================================
  const DEFAULT_POPUP_SVG = '../global assets/Images/Popup-images/dummy-svg-image.svg';
  const DEFAULT_POPUP_PDF = '../global assets/PDF-files/dummy-pdf.pdf';
  const ENQUIRY_WHATSAPP_NUMBER = '917530025147';

  window.openStatexSvgModal = async function (productNameOrSrc, explicitSvgSrc, explicitPdfSrc) {
    const modal = document.getElementById('product-image-modal');
    const modalImg = document.getElementById('product-modal-img');
    const downloadBtn = document.getElementById('product-modal-download');
    const shareBtn = document.getElementById('product-modal-share');
    const whatsappBtn = document.getElementById('product-modal-whatsapp');
    if (!modal || !modalImg) return;

    let targetSrc = explicitSvgSrc || DEFAULT_POPUP_SVG;

    if (!explicitSvgSrc && productNameOrSrc) {
      if (typeof productNameOrSrc === 'string' && (productNameOrSrc.endsWith('.svg') || productNameOrSrc.includes('/'))) {
        targetSrc = productNameOrSrc;
      } else {
        const product = await fetchProductMedia(productNameOrSrc);
        if (product && product.svg && product.svg.file_path) {
          targetSrc = getMediaFullUrl(product.svg.file_path);
        }
      }
    }

    if (modalImg.getAttribute('src') !== targetSrc) {
      modalImg.src = targetSrc;
    }

    const prodName = typeof productNameOrSrc === 'string' && !productNameOrSrc.includes('/') ? productNameOrSrc : 'this product';
    modal.dataset.productName = prodName;

    const targetPdfSrc = explicitPdfSrc || DEFAULT_POPUP_PDF;
    const targetPdfFilename = targetPdfSrc.split('/').pop().split('?')[0] || 'dummy-pdf.pdf';
    const absPdfUrl = getMediaAbsoluteUrl(targetPdfSrc);

    if (downloadBtn) {
      downloadBtn.href = targetPdfSrc;
      downloadBtn.setAttribute('download', targetPdfFilename);
    }

    if (shareBtn) {
      shareBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const waShareMsg = `Check out the product specification PDF for ${prodName}:\n${absPdfUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(waShareMsg)}`, '_blank', 'noopener,noreferrer');
      };
    }

    if (whatsappBtn) {
      const waEnquiryMsg = `Hello Statex, I need to enquire about ${prodName}. Please share this product details.`;
      whatsappBtn.href = `https://wa.me/${ENQUIRY_WHATSAPP_NUMBER}?text=${encodeURIComponent(waEnquiryMsg)}`;
    }

    modal.classList.add('active');
    if (typeof window.resetProductImageZoom === 'function') {
      window.resetProductImageZoom();
    }

    // Disable flipbook flipping while popup is open
    if (typeof $ !== 'undefined' && $('#flipbook').length && $('#flipbook').turn) {
      try {
        $('#flipbook').turn('disable', true);
      } catch (err) {}
    }
  };

  window.closeStatexSvgModal = function () {
    const modal = document.getElementById('product-image-modal');
    if (modal) {
      modal.classList.remove('active');
    }
    if (typeof window.resetProductImageZoom === 'function') {
      window.resetProductImageZoom();
    }
    if (typeof $ !== 'undefined' && $('#flipbook').length && $('#flipbook').turn) {
      try {
        $('#flipbook').turn('disable', false);
      } catch (err) {}
    }
  };

  // =========================================================
  // Initialize DOM References & Event Delegation
  // =========================================================
  function initDomElements() {
    if (videoDialog) return;

    // Video Elements
    videoDialog = document.getElementById('statexVideoPopup');
    videoPlayer = document.getElementById('statexVideoPlayer');
    videoTitle = document.getElementById('statexVideoProductTitle');
    videoCategory = document.getElementById('statexVideoCategory');
    videoDownloadBtn = document.getElementById('statexVideoDownloadBtn');
    videoShareBtn = document.getElementById('statexVideoShareBtn');
    videoWhatsappBtn = document.getElementById('statexVideoWhatsappBtn');
    videoEmptyState = document.getElementById('statexVideoEmptyState');
    videoMediaContainer = document.getElementById('statexVideoMediaContainer');
    videoLoading = document.getElementById('statexVideoLoading');

    // Stop playback when video dialog closes via Esc or light-dismiss
    if (videoDialog) {
      videoDialog.addEventListener('close', () => {
        videoDialog.returnValue = '';
        if (videoPlayer) {
          videoPlayer.pause();
          videoPlayer.src = '';
        }
      });
    }

    // Light-dismiss fallback for browsers without <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        if (e.target !== dialog) return false;
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
        dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
      }
    }
  }

  // Global click event delegation for product video buttons across all pages
  document.addEventListener('click', (e) => {
    // Video trigger
    const videoBtn = e.target.closest('.statex-video-btn, [data-statex-video], [data-action="video"]');
    if (videoBtn) {
      e.preventDefault();
      e.stopPropagation();
      const productId = videoBtn.getAttribute('data-product-id') ||
                        videoBtn.closest('[data-product-id]')?.getAttribute('data-product-id');
      const product = videoBtn.getAttribute('data-product') || 
                      videoBtn.getAttribute('data-statex-video') || 
                      videoBtn.closest('[data-product]')?.getAttribute('data-product') ||
                      videoBtn.closest('.product-container')?.getAttribute('data-product');
      if (productId || product) {
        window.openStatexVideoModal(productId || product, product);
      }
      return;
    }

    // SVG trigger
    const svgBtn = e.target.closest('.statex-svg-btn, [data-statex-svg], [data-action="svg"]');
    if (svgBtn) {
      e.preventDefault();
      e.stopPropagation();
      const svgSrc = svgBtn.getAttribute('data-svg') || DEFAULT_POPUP_SVG;
      const pdfSrc = svgBtn.getAttribute('data-pdf') || DEFAULT_POPUP_PDF;
      const product = svgBtn.getAttribute('data-product') || 
                      svgBtn.getAttribute('data-statex-svg') || 
                      svgBtn.closest('[data-product]')?.getAttribute('data-product') ||
                      svgBtn.closest('.product-container')?.getAttribute('data-product');
      window.openStatexSvgModal(product, svgSrc, pdfSrc);
    }
  });

  // Init when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDomElements);
  } else {
    initDomElements();
  }

})();

