import { Component, AfterViewInit, ViewChild, ElementRef, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { register } from 'swiper/element/bundle';
import gsap from 'gsap';

// Register Swiper custom elements
register();

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule, RouterModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss'
})
export class GalleryComponent implements OnInit, AfterViewInit {
  @ViewChild('mainSwiper') mainSwiperRef!: ElementRef;
  @ViewChild('thumbsSwiper') thumbsSwiperRef!: ElementRef;

  images = [
    {
      url: 'assets/gallery/Budhapest1.jpeg',
      title: 'Professional Consultation',
      heading: 'Budapest, Hungary',
      subheading: 'GOLDEN CITY LIGHTS',
      description: 'Explore and wing your career paths with certified global consultants.'
    },
    {
      url: 'assets/gallery/Austria.png',
      title: 'Study Abroad Guidance',
      heading: 'Vienna, Austria',
      subheading: 'CLASSIC EUROPEAN CHARM',
      description: 'Explore world-class academic institutions and secure your study visas.'
    },
    {
      url: 'assets/gallery/budhapest.jpeg',
      title: 'Work Permit Success',
      heading: 'Budapest, Hungary',
      subheading: 'RIVERSIDE NIGHT VIBES',
      description: 'Unlock direct access to employment opportunities across the Schengen zone.'
    },
    {
      url: 'assets/gallery/Budhapest2.jpeg',
      title: 'Employment Services',
      heading: 'Budapest, Hungary',
      subheading: 'DANUBE EVENING VIEWS',
      description: 'Join stable industrial teams with premium accommodation and flight assistance.'
    },
    {
      url: 'assets/gallery/Budhapest5.jpeg',
      title: 'Hospitality Placements',
      heading: 'Prague, Czechia',
      subheading: 'HISTORIC NIGHTLIFE',
      description: 'Build your career in leading European hotel chains and luxury resorts.'
    },
    {
      url: 'assets/gallery/Budhapest6.mp4',
      title: 'Culinary Opportunities',
      heading: 'Budapest, Hungary',
      subheading: 'COZY WINTER STREETS',
      description: 'Train with top-tier international chefs and manage premium kitchen operations.'
    },
    {
      url: 'assets/gallery/snow1.jpeg',
      title: 'Hotel Operations',
      heading: 'Budapest, Hungary',
      subheading: 'SNOWY CITY ESCAPES',
      description: 'Gain global hospitality experience in luxury hotels in major European cities.'
    },
    {
      url: 'assets/gallery/Budhapest3.mp4',
      title: 'Industrial Placements',
      heading: 'Budapest, Hungary',
      subheading: 'EUROPEAN URBAN LIFE',
      description: 'Connect with expanding warehouse and manufacturing sectors in Central Europe.'
    },
    {
      url: 'assets/gallery/church.jpeg',
      title: 'Professional Network',
      heading: 'Munich, Germany',
      subheading: 'ICONIC CITY LANDMARKS',
      description: 'Bridge your qualifications with international market demands and succeed.'
    }
  ];

  activeIndex = 0;
  selectedImageUrl = '';
  selectedImage: string | null = null;

  ngOnInit() {
    this.selectedImageUrl = this.images[0].url;
  }

  isVideo(url: string): boolean {
    if (!url) return false;

    return url.toLowerCase().match(/\.(mp4|webm|ogg|mov)$/i) != null;
  }
  ngAfterViewInit() {
    const mainEl = this.mainSwiperRef.nativeElement;
    const thumbsEl = this.thumbsSwiperRef.nativeElement;

    // Configure Thumbs Swiper (bottom cards — untouched)
    Object.assign(thumbsEl, {
      direction: 'horizontal',
      slidesPerView: 4,
      spaceBetween: 16,
      centeredSlides: false,
      slideToClickedSlide: true,
      watchSlidesProgress: true,
      loop: true,
    });
    thumbsEl.initialize();

    // Click support for all thumb slides including Swiper loop clones
    thumbsEl.addEventListener('click', (e: MouseEvent) => {
      const slide = (e.target as HTMLElement).closest('swiper-slide');
      if (slide) {
        const idxAttr = slide.getAttribute('data-swiper-slide-index') || slide.getAttribute('data-index');
        if (idxAttr !== null) {
          this.setActiveSlide(parseInt(idxAttr, 10));
        }
      }
    });

    // Configure Main Swiper — fade effect so there's no translate fighting GSAP
    Object.assign(mainEl, {
      effect: 'fade',
      fadeEffect: { crossFade: true },
      speed: 900,
      loop: true,
      autoplay: {
        delay: 5500,
        disableOnInteraction: false,
      },
    });
    mainEl.initialize();

    // ── Animate the INCOMING slide only via GSAP ──────────────────────────────
    const animateSlideIn = (slide: Element | null) => {
      if (!slide) return;

      const bg = slide.querySelector<HTMLElement>('.full-bg-img, .full-bg-video');
      const sub = slide.querySelector<HTMLElement>('.slide-subheading');
      const heading = slide.querySelector<HTMLElement>('.slide-heading');
      const desc = slide.querySelector<HTMLElement>('.slide-description');

      // Reset everything first so it doesn't inherit a stale state
      if (bg) gsap.set(bg, { scale: 1.08, clearProps: 'filter,opacity' });

      // 1. Subtle Ken Burns: image drifts from 1.08 → 1.0
      if (bg) {
        gsap.to(bg, {
          scale: 1,
          duration: 7,
          ease: 'none',
          overwrite: true,
        });
      }

      // 2. Staggered text: clip-path wipe up + fade
      const textEls = [sub, heading, desc].filter(Boolean) as HTMLElement[];
      gsap.set(textEls, { opacity: 0, y: 28, clipPath: 'inset(100% 0 0 0)' });
      gsap.to(textEls, {
        opacity: 1,
        y: 0,
        clipPath: 'inset(0% 0 0 0)',
        duration: 0.9,
        stagger: 0.13,
        ease: 'power3.out',
        delay: 0.15,
        overwrite: true,
      });
    };

    // ── Animate the OUTGOING slide (quick fade-out text) ─────────────────────
    const animateSlideOut = (slide: Element | null) => {
      if (!slide) return;
      const textEls = slide.querySelectorAll<HTMLElement>('.slide-subheading, .slide-heading, .slide-description');
      gsap.to(textEls, {
        opacity: 0,
        y: -16,
        duration: 0.3,
        ease: 'power2.in',
        overwrite: true,
      });
    };

    mainEl.addEventListener('swiperslidechange', (event: any) => {
      const swiper = event.detail[0];
      this.activeIndex = swiper.realIndex;
      this.selectedImageUrl = this.images[this.activeIndex].url;

      // Sync bottom thumbnail carousel position
      if (thumbsEl.swiper) {
        thumbsEl.swiper.slideToLoop(this.activeIndex);
      }

      // Update active state on all slides including clones
      this.updateThumbnailsActiveState(this.activeIndex);

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animateSlideOut(swiper.slides[swiper.previousIndex]);
        animateSlideIn(swiper.slides[swiper.activeIndex]);
      }
    });

    // Initial animation for slide 0
    setTimeout(() => {
      this.updateThumbnailsActiveState(0);
      if (mainEl.swiper) {
        animateSlideIn(mainEl.swiper.slides[mainEl.swiper.activeIndex]);
      }
    }, 120);
  }

  updateThumbnailsActiveState(realIndex: number) {
    const thumbsEl = this.thumbsSwiperRef?.nativeElement;
    if (!thumbsEl) return;

    // Query all swiper-slide elements (including Swiper's loop clones)
    const slides = thumbsEl.querySelectorAll('swiper-slide');
    slides.forEach((slide: HTMLElement) => {
      const slideIdxAttr = slide.getAttribute('data-swiper-slide-index');
      const idx = slideIdxAttr !== null ? parseInt(slideIdxAttr, 10) : parseInt(slide.getAttribute('data-index') || '-1', 10);
      const card = slide.querySelector('.thumbnail-card');
      if (card) {
        if (idx === realIndex) {
          card.classList.add('active');
        } else {
          card.classList.remove('active');
        }
      }
    });
  }

  setActiveSlide(index: number) {
    const mainSwiper = this.mainSwiperRef.nativeElement.swiper;
    if (mainSwiper) {
      mainSwiper.slideToLoop(index);
    }
    this.updateThumbnailsActiveState(index);
  }

  slidePrev() {
    const mainSwiper = this.mainSwiperRef.nativeElement.swiper;
    if (mainSwiper) {
      mainSwiper.slidePrev();
    }
  }

  slideNext() {
    const mainSwiper = this.mainSwiperRef.nativeElement.swiper;
    if (mainSwiper) {
      mainSwiper.slideNext();
    }
  }

  openLightbox(url: string) {
    this.selectedImage = url;
    document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    this.selectedImage = null;
    document.body.style.overflow = 'auto';
  }
}

