/* eslint-disable no-return-assign */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable consistent-return */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/prop-types */
/* eslint-disable react/no-array-index-key */
import { Box, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@material-ui/core';
import React, { FC, useState, useEffect, useRef, useMemo } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import type Player from 'video.js/dist/types/player';

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

interface Chapter {
  title: string;
  startTime: number;
  endTime?: number;
}

interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface Transcription {
  startTime: number;
  endTime?: number;
  words?: {
    word: string;
    start: number;
    end: number;
  }[];
  text?: string;
}
interface JWPlayerProps {
  videoSrc: string;
  chaptersData?: Chapter[];
  boundingData?: BoundingBox[];
  isAccordianView?: boolean;
  transcriptions?: Transcription[];
}

export const VideoPlayer: FC<JWPlayerProps> = (props) => {
  const { videoSrc, chaptersData, boundingData, isAccordianView = false, transcriptions = [] } = props;
  console.log('🚀 ~ transcriptions:', transcriptions);
  console.log('🚀 ~ chaptersData:', chaptersData, boundingData);
  const videoRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<Player | null>(null);
  const [chapters, setChapters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const transcriptRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const lastActiveIndex = useRef<number | null>(null);

  const getPlayerInstance = () => playerRef.current;

  const addChapterSegments = (player, chapters) => {
    if (!player || !chapters.length) return;

    const duration = player.duration();
    if (!duration) return;

    const { seekBar } = player.controlBar.progressControl;
    const playProgressBar = seekBar?.el()?.querySelector('.vjs-play-progress');

    const existingOverlay = seekBar?.el()?.querySelector('.vjs-chapters-overlay');
    if (existingOverlay) {
      existingOverlay?.remove();
    }

    const chaptersOverlay = document.createElement('div');
    chaptersOverlay.className = 'vjs-chapters-overlay';

    chapters.forEach((chapter, index) => {
      const segment = document.createElement('div');
      segment.className = 'vjs-chapter-segment';

      const startPercent = (chapter.startTime / duration) * 100;
      let widthPercent = 0;

      // Calculate width percent based on endTime if it's provided
      if (chapter.endTime) {
        const endPercent = (chapter.endTime / duration) * 100;
        widthPercent = endPercent - startPercent;
      }
      // Fallback: Calculate width if no endTime is provided
      if (!chapter.endTime && index < chapters.length - 1) {
        const nextChapterStartTime = chapters[index + 1].startTime;
        widthPercent = ((nextChapterStartTime - chapter.startTime) / duration) * 100;
      } else if (!chapter.endTime) {
        // If it's the last chapter and no endTime, we just use the remaining duration
        widthPercent = 100 - startPercent;
      }

      segment.style.left = `${startPercent}%`;
      segment.style.width = `${widthPercent}%`;

      // Add chapter title as a tooltip
      const tooltip = document.createElement('div');
      tooltip.className = 'vjs-chapter-tooltip';
      tooltip.textContent = chapter.title;
      segment.appendChild(tooltip);

      // Show tooltip when hovering over the segment
      segment.addEventListener('mouseenter', () => {
        tooltip.style.display = 'block';
      });

      segment.addEventListener('mousemove', (e) => {
        const rect = segment.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        tooltip.style.left = `${mouseX}px`;
      });

      segment.addEventListener('mouseleave', () => {
        tooltip.style.display = 'none';
      });

      chaptersOverlay.appendChild(segment);
    });

    // Insert the overlay above the progress bar
    seekBar.el().insertBefore(chaptersOverlay, playProgressBar);
    seekBar.el().style.position = 'relative';
    seekBar.el().style.overflow = 'visible';

    // Update chapter segment fill based on current time
    const updateChapterFill = () => {
      const currentTime = player.currentTime();
      const segments = chaptersOverlay.querySelectorAll('.vjs-chapter-segment');

      segments.forEach((segment, index) => {
        const chapter = chapters[index];
        const chapterStartTime = chapter.startTime;

        // Type-cast 'segment' to HTMLElement
        const segmentElement = segment as HTMLElement;

        if (currentTime < chapterStartTime) {
          segmentElement.style.setProperty('--fill-width', '0%');
        } else if (currentTime >= chapterStartTime) {
          segmentElement.style.setProperty('--fill-width', '100%');
        }
      });
    };

    // Listen for time updates to adjust chapter progress
    player.on('timeupdate', updateChapterFill);
    updateChapterFill();
  };

  const addTextOverlays = (player) => {
    const playerEl = player?.el?.();
    if (!playerEl) return;

    // Prevent duplicates
    if (playerEl.querySelector('.vjs-custom-overlays')) return;

    const overlayWrapper = document.createElement('div');
    overlayWrapper.className = 'vjs-custom-overlays';

    overlayWrapper.innerHTML = `
    <div class="vjs-overlay top-left" style="display:none;"></div>
  `;

    playerEl.appendChild(overlayWrapper);
  };

  const addBoundingBoxes = (player, boxes = []) => {
    if (!boxes.length) return;

    const playerEl = player.el();

    // Remove existing boxes
    playerEl.querySelectorAll('.vjs-bounding-box').forEach((el) => el.remove());

    const videoEl = player.el().querySelector('video');
    if (!videoEl) return;

    const { videoWidth } = videoEl;
    const { videoHeight } = videoEl;

    if (!videoWidth || !videoHeight) return;

    boxes.forEach((box) => {
      const boxEl = document.createElement('div');
      boxEl.className = 'vjs-bounding-box';

      const left = (box.x1 / videoWidth) * 100;
      const top = (box.y1 / videoHeight) * 100;
      const width = ((box.x2 - box.x1) / videoWidth) * 100;
      const height = ((box.y2 - box.y1) / videoHeight) * 100;

      boxEl.style.left = `${left}%`;
      boxEl.style.top = `${top}%`;
      boxEl.style.width = `${width}%`;
      boxEl.style.height = `${height}%`;

      playerEl.appendChild(boxEl);
    });
  };

  useEffect(() => {
    if (!videoRef.current || playerRef.current) return;

    // Create video.js element
    const videoElement = document.createElement('video-js');
    videoElement.classList.add('vjs-big-play-centered');
    videoRef.current.appendChild(videoElement);

    // Initialize player
    const player = videojs(videoElement, {
      techOrder: ['html5'],
      controls: true,
      inactivityTimeout: 0,
      autoplay: chaptersData && chaptersData.length > 0,
      preload: 'auto',
      responsive: true,
      fluid: true,
      sources: [{ src: videoSrc }],
    });

    playerRef.current = player;

    // Prepare chapters
    const finalChapters = chaptersData && chaptersData.length ? chaptersData : [];

    setChapters(finalChapters);

    // Force immediate buffering
    player.ready(() => {
      player.load();
    });

    // Fastest safe event to render UI
    player.one('loadeddata', () => {
      const duration = player.duration();

      if (duration && !Number.isNaN(duration)) {
        requestAnimationFrame(() => {
          addChapterSegments(player, finalChapters);
          addTextOverlays(player);
          addBoundingBoxes(player, boundingData);
        });
      }

      setIsLoading(false);
    });

    // Check if there's a startTime to seek to
    if (chaptersData && chaptersData[0]) {
      player.currentTime(chaptersData[0].startTime); // Start the video at the first chapter's start time
    }

    // Cleanup on unmount / source change
    return () => {
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [videoSrc, chaptersData]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !chaptersData?.length) return;

    const ensureOverlay = () => player?.el?.()?.querySelector('.vjs-overlay.top-left') as HTMLElement | null;

    const handleChapterTitleOverlay = () => {
      const currentTime = player.currentTime();
      const topLeft = ensureOverlay();

      if (!topLeft) return;

      const activeChapter = chaptersData.find((chapter, index) => {
        const start = chapter.startTime;
        const end = chapter.endTime
        ?? chaptersData[index + 1]?.startTime
        ?? Infinity;

        return currentTime >= start && currentTime < end;
      });

      if (activeChapter) {
        topLeft.textContent = activeChapter.title;
        topLeft.style.display = 'block';
      } else {
        topLeft.textContent = '';
        topLeft.style.display = 'none';
      }
    };

    player.on('timeupdate', handleChapterTitleOverlay);
    handleChapterTitleOverlay();

    return () => {
      player.off('timeupdate', handleChapterTitleOverlay);
    };
  }, [chaptersData]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    let lastTime = 0;

    const onTimeUpdate = () => {
      const t = player.currentTime();
      if (Math.abs(t - lastTime) > 0.1) { // update every 100ms
        lastTime = t;
        setCurrentTime(t);
      }
    };

    player.on('timeupdate', onTimeUpdate);

    return () => {
      player.off('timeupdate', onTimeUpdate);
    };
  }, []);

  useEffect(() => {
    transcriptRefs.current = {};
    lastActiveIndex.current = null;
  }, [transcriptions]);

  const activeTranscriptIndex = useMemo(() => transcriptions.findIndex(
    (t) => currentTime >= t.startTime && currentTime < (t.endTime ?? Infinity)
  ), [currentTime, transcriptions]);

  const seekTo = (time: number) => {
    const player = playerRef.current;
    if (player) {
      player.currentTime(time);
      player.play();
    }
  };

  useEffect(() => {
    if (
      activeTranscriptIndex !== -1
    && activeTranscriptIndex !== lastActiveIndex.current
    ) {
      transcriptRefs.current[activeTranscriptIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      lastActiveIndex.current = activeTranscriptIndex;
    }
  }, [activeTranscriptIndex]);

  return (
    <>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: isAccordianView ? '0px' : '20px' }}>
        <div data-vjs-player style={{ marginBottom: '0px', minHeight: 'auto' }}>
          <div ref={videoRef} />
        </div>
        <Box
          mt={2}
          maxHeight="220px"
          overflow="auto"
          border="1px solid #e0e0e0"
          borderRadius="6px"
          bgcolor="#000"
          p={1}
        >
          {transcriptions.map((t, index) => {
            const isActive = index === activeTranscriptIndex;

            return (
              <Box
                key={`${t.startTime}-${index}`}
                ref={(el: HTMLDivElement | null) => {
                  transcriptRefs.current[index] = el;
                }}
                onClick={() => seekTo(t.startTime)}
                sx={{
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  mb: '6px',
                  backgroundColor: isActive ? '#111' : 'transparent',
                  color: '#fff',
                  transition: 'background-color 0.2s',
                  '&:hover': {
                    backgroundColor: '#1a1a1a',
                  },
                }}
              >
                {/* Timestamp */}
                <Typography
                  variant="caption"
                  sx={{ opacity: 0.6, display: 'block', mb: '2px' }}
                >
                  {formatTime(t.startTime)}
                </Typography>

                {/* Transcript Text */}
                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                  {isActive && t.words?.length ? (
                  /* ✅ Word-by-word highlight ONLY for active transcript */
                    t.words.map((w, i) => {
                      const isWordActive = currentTime >= w.start && currentTime < w.end;

                      return (
                        <span
                          key={`${w.start}-${i}`}
                          style={{
                            backgroundColor: isWordActive
                              ? '#ffeb3b'
                              : 'transparent',
                            color: isWordActive ? '#000' : '#ddd',
                            marginRight: '4px',
                            padding: '1px 3px',
                            borderRadius: '3px',
                            transition: 'background-color 80ms linear',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          {w.word}
                        </span>
                      );
                    })
                  ) : (
                  /* ✅ Plain text for inactive transcripts */
                    <span style={{ color: '#ddd' }}>{t.text}</span>
                  )}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </div>
    </>
  );
};
