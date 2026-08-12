import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { perfumes } from '../../data/perfumes';
import PerfumeChooser from './PerfumeChooser';
import PerfumeDetail from './PerfumeDetail';
import './carousel.css';

export default function PerfumeCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(null);
  const [view, setView] = useState('chooser'); // 'chooser' | 'detail'

  const isAnimating = useRef(false);
  const autoplayTimer = useRef(null);

  // DOM Refs for GSAP transition layers
  const appRef = useRef(null);
  const chooserLayerRef = useRef(null);
  const detailLayerRef = useRef(null);

  const heroCurrentRef = useRef(null);
  const heroNextRef = useRef(null);
  const bgCurrentRef = useRef(null);
  const bgNextRef = useRef(null);
  const infoRef = useRef(null);

  const [displayIndex, setDisplayIndex] = useState(0);

  const currentPerfume = perfumes[activeIndex];
  const displayPerfume = perfumes[displayIndex];
  const targetNextPerfume = nextIndex !== null ? perfumes[nextIndex] : currentPerfume;

  // Preload images for buttery smooth transitions
  useEffect(() => {
    perfumes.forEach((item) => {
      const img = new Image();
      img.src = item.image;
    });
  }, []);

  // Autoplay management
  const resetAutoplay = () => {
    if (autoplayTimer.current) {
      autoplayTimer.current.kill();
    }
    if (view === 'detail') {
      autoplayTimer.current = gsap.delayedCall(3.8, () => {
        handleNext();
      });
    }
  };

  useEffect(() => {
    resetAutoplay();
    return () => {
      if (autoplayTimer.current) autoplayTimer.current.kill();
    };
  }, [activeIndex, view]);

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrevious();
      if (e.key === 'Escape' && view === 'detail') handleBackToChooser();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, view, isAnimating.current]);

  // GSAP: Open Detail View from Chooser
  const handleSelect = (index) => {
    if (isAnimating.current) return;
    isAnimating.current = true;
    setActiveIndex(index);
    setDisplayIndex(index);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setView('detail');
          isAnimating.current = false;
        }
      });

      // 1. Chooser exit
      tl.to('.chooser-title', {
        y: -40,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in'
      });

      tl.to(
        '.perfume-card',
        {
          y: 50,
          opacity: 0,
          scale: 0.85,
          stagger: 0.035,
          duration: 0.45,
          ease: 'power3.in'
        },
        0.05
      );

      tl.to(
        '.chooser-controls',
        { opacity: 0, duration: 0.2 },
        0
      );

      // Make detail layer visible
      tl.set(detailLayerRef.current, { visibility: 'visible', opacity: 1 }, 0.45);
      tl.to(chooserLayerRef.current, { opacity: 0, duration: 0.2 }, 0.45);

      // 2. Detail entrance
      gsap.set(heroCurrentRef.current, {
        x: 180,
        scale: 1.22,
        opacity: 0,
        filter: 'blur(18px)'
      });

      gsap.set(bgCurrentRef.current, {
        x: -100,
        scale: 1.3,
        opacity: 0,
        filter: 'blur(28px)'
      });

      gsap.set(infoRef.current, {
        x: 80,
        opacity: 0
      });

      tl.to(
        bgCurrentRef.current,
        {
          x: 0,
          scale: 1.18,
          opacity: 0.3,
          filter: 'blur(22px)',
          duration: 0.9,
          ease: 'power3.out'
        },
        0.5
      );

      tl.to(
        heroCurrentRef.current,
        {
          x: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          ease: 'expo.out'
        },
        0.55
      );

      tl.to(
        infoRef.current,
        {
          x: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out'
        },
        0.75
      );
    }, appRef);
  };

  // GSAP: Return from Detail View to Chooser
  const handleBackToChooser = () => {
    if (isAnimating.current) return;
    isAnimating.current = true;
    if (autoplayTimer.current) autoplayTimer.current.pause();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setView('chooser');
          gsap.set(detailLayerRef.current, { visibility: 'hidden' });
          isAnimating.current = false;
        }
      });

      tl.to(infoRef.current, {
        x: 80,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in'
      });

      tl.to(
        heroCurrentRef.current,
        {
          x: -120,
          scale: 1.12,
          opacity: 0,
          filter: 'blur(14px)',
          duration: 0.5,
          ease: 'power3.in'
        },
        0
      );

      tl.to(
        bgCurrentRef.current,
        {
          x: -150,
          opacity: 0,
          duration: 0.5,
          ease: 'power3.in'
        },
        0
      );

      tl.to(detailLayerRef.current, { opacity: 0, duration: 0.3 }, 0.35);

      tl.fromTo(
        chooserLayerRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.35 },
        0.45
      );

      tl.fromTo(
        '.chooser-title',
        { y: -40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
        0.48
      );

      tl.fromTo(
        '.perfume-card',
        { y: 40, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.04, ease: 'power3.out' },
        0.5
      );

      tl.fromTo(
        '.chooser-controls',
        { opacity: 0 },
        { opacity: 1, duration: 0.3 },
        0.6
      );
    }, appRef);
  };

  // GSAP: True 3D Cylindrical Carousel Rotation (rotationY + Z depth + transformOrigin)
  const transitionToNext = (targetIdx, direction = 1) => {
    if (isAnimating.current) return;
    isAnimating.current = true;
    setNextIndex(targetIdx);

    // 3D Carousel Cylinder Math Parameters
    const itemLength = perfumes.length;
    const rY = 360 / itemLength; // Step angle per item (72deg for 5 items)
    const radius = 550; // Cylinder 3D radius depth in pixels

    const ctx = gsap.context(() => {
      // 1. Initial 3D transform set for incoming hero bottle:
      // Positioned around a 3D cylindrical wheel using rotationY, z depth, and transformOrigin 50% 50% -radius
      gsap.set(heroNextRef.current, {
        rotationY: direction * rY,
        z: 0,
        x: direction * 180,
        scale: 1.15,
        opacity: 0,
        force3D: true,
        transformPerspective: 800,
        transformOrigin: `50% 50% -${radius}px`
      });

      gsap.set(bgNextRef.current, {
        rotationY: direction * (rY * 0.5),
        z: -150,
        x: direction * -120,
        scale: 1.25,
        opacity: 0,
        force3D: true,
        transformPerspective: 800
      });

      gsap.set(infoRef.current, {
        x: direction * 40,
        opacity: 0,
        force3D: true
      });

      // 2. Timeline for 3D Carousel Arc Rotation
      const tl = gsap.timeline({
        onComplete: () => {
          setActiveIndex(targetIdx);
          setDisplayIndex(targetIdx);
          setNextIndex(null);

          gsap.set(heroCurrentRef.current, {
            rotationY: 0,
            z: 0,
            x: 0,
            scale: 1,
            opacity: 1,
            force3D: true,
            transformPerspective: 800,
            transformOrigin: `50% 50% -${radius}px`
          });
          gsap.set(bgCurrentRef.current, {
            rotationY: 0,
            z: 0,
            x: 0,
            scale: 1.18,
            opacity: 0.3,
            force3D: true,
            transformPerspective: 800
          });
          gsap.set(heroNextRef.current, { opacity: 0, rotationY: 0, z: 0, x: 0 });
          gsap.set(bgNextRef.current, { opacity: 0, rotationY: 0, z: 0, x: 0 });
          gsap.set(infoRef.current, { x: 0, opacity: 1 });

          isAnimating.current = false;
        }
      });

      // 3. Outgoing Hero Bottle 3D Cylinder Orbit Out
      tl.to(heroCurrentRef.current, {
        rotationY: direction * -rY,
        x: direction * -180,
        scale: 0.85,
        opacity: 0,
        duration: 0.42,
        ease: 'expo.inOut',
        force3D: true
      }, 0);

      tl.to(bgCurrentRef.current, {
        rotationY: direction * (-rY * 0.5),
        x: direction * 120,
        scale: 1.05,
        opacity: 0,
        duration: 0.42,
        ease: 'expo.inOut',
        force3D: true
      }, 0);

      tl.to(infoRef.current, {
        x: direction * -25,
        opacity: 0,
        duration: 0.18,
        ease: 'power2.in',
        force3D: true,
        onComplete: () => {
          setDisplayIndex(targetIdx);
        }
      }, 0);

      // 4. Incoming Hero Bottle 3D Cylinder Orbit In
      tl.to(heroNextRef.current, {
        rotationY: 0,
        z: 0,
        x: 0,
        scale: 1,
        opacity: 1,
        duration: 0.65,
        ease: 'expo.out',
        force3D: true
      }, 0.18);

      tl.to(bgNextRef.current, {
        rotationY: 0,
        z: 0,
        x: 0,
        scale: 1.18,
        opacity: 0.3,
        duration: 0.65,
        ease: 'expo.out',
        force3D: true
      }, 0.18);

      tl.to(infoRef.current, {
        x: 0,
        opacity: 1,
        duration: 0.5,
        ease: 'power3.out',
        force3D: true
      }, 0.18);
    }, appRef);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % perfumes.length;
    if (view === 'chooser') {
      setActiveIndex(nextIdx);
    } else {
      transitionToNext(nextIdx, 1);
    }
  };

  const handlePrevious = () => {
    const prevIdx = (activeIndex - 1 + perfumes.length) % perfumes.length;
    if (view === 'chooser') {
      setActiveIndex(prevIdx);
    } else {
      transitionToNext(prevIdx, -1);
    }
  };

  return (
    <main ref={appRef} className="perfume-app">
      {/* Master luxury black and gold background */}
      <div className="master-bg" />

      {/* Top Header Branding */}
      <header className="app-header">
        <div className="brand-logo">
          <span className="dot" />
          AURA
        </div>
      </header>

      {/* Chooser Scene Layer */}
      <div ref={chooserLayerRef} className="chooser-layer">
        <PerfumeChooser
          perfumes={perfumes}
          activeIndex={activeIndex}
          onSelect={handleSelect}
          onSelectCardOnly={(idx) => {
            setActiveIndex(idx);
            setDisplayIndex(idx);
          }}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
      </div>

      {/* Detail Scene Layer */}
      <div ref={detailLayerRef} className="detail-layer">
        <PerfumeDetail
          currentPerfume={displayPerfume}
          nextPerfume={targetNextPerfume}
          allPerfumes={perfumes}
          activeIndex={activeIndex}
          onSelect={(idx) => {
            if (idx !== activeIndex) {
              const dir = idx > activeIndex ? 1 : -1;
              transitionToNext(idx, dir);
            }
          }}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onBack={handleBackToChooser}
          heroCurrentRef={heroCurrentRef}
          heroNextRef={heroNextRef}
          bgCurrentRef={bgCurrentRef}
          bgNextRef={bgNextRef}
          infoRef={infoRef}
        />
      </div>
    </main>
  );
}
