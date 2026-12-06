'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import { numToAlpha, countryNames } from '@/lib/countries';

interface GlobeProps {
  visitedCodes: string[];
  countryCounts: Record<string, number>;
}

const VISITED_PALETTE = [
  '#c9a96e', '#e8c47a', '#4ecdc4', '#52b788', '#4a9eff', '#e05c5c',
  '#f0a050', '#a78bfa', '#f472b6', '#38bdf8', '#fbbf24', '#34d399',
];

export function Globe({ visitedCodes, countryCounts }: GlobeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const rotationRef = useRef<[number, number, number]>([-15, -40, 0]);
  const isDragging = useRef(false);
  const autoRotate = useRef(true);
  const frameRef = useRef<number>(0);
  const tickRef = useRef(0);
  const countryColorsRef = useRef<Map<string, number>>(new Map());

  const visitedSet = useRef(new Set(visitedCodes));
  visitedSet.current = new Set(visitedCodes);

  function getVisitedColor(alpha: string, tick: number): string {
    if (!countryColorsRef.current.has(alpha)) {
      countryColorsRef.current.set(alpha, Math.floor(Math.random() * VISITED_PALETTE.length));
    }
    const baseIdx = countryColorsRef.current.get(alpha)!;
    const shift = Math.floor(tick / 180) % VISITED_PALETTE.length;
    return VISITED_PALETTE[(baseIdx + shift) % VISITED_PALETTE.length];
  }

  const render = useCallback(() => {
    const svg = d3.select(svgRef.current);
    const node = svgRef.current;
    if (!node) return;

    const width = node.clientWidth;
    const height = node.clientHeight;
    const size = Math.min(width, height);
    const projection = d3.geoOrthographic()
      .scale(size / 2.15)
      .translate([width / 2, height / 2])
      .rotate(rotationRef.current)
      .clipAngle(90);

    const path = d3.geoPath(projection);

    svg.select<SVGCircleElement>('.globe-ocean')
      .attr('cx', width / 2)
      .attr('cy', height / 2)
      .attr('r', projection.scale());

    svg.select<SVGPathElement>('.globe-graticule')
      .attr('d', path(d3.geoGraticule10()) || '');

    const tick = tickRef.current;
    svg.selectAll<SVGPathElement, GeoJSON.Feature>('.country')
      .attr('d', d => path(d) || '')
      .attr('fill', (d: any) => {
        const alpha = numToAlpha[Number(d.id)];
        if (alpha && visitedSet.current.has(alpha)) {
          return getVisitedColor(alpha, tick);
        }
        return '#1e3a2a';
      });

    svg.select<SVGCircleElement>('.globe-rim')
      .attr('cx', width / 2)
      .attr('cy', height / 2)
      .attr('r', projection.scale());
  }, []);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    const node = svgRef.current;
    if (!node) return;

    const width = node.clientWidth;
    const height = node.clientHeight;
    const size = Math.min(width, height);

    const projection = d3.geoOrthographic()
      .scale(size / 2.15)
      .translate([width / 2, height / 2])
      .rotate(rotationRef.current)
      .clipAngle(90);

    const defs = svg.append('defs');

    // Soft glow filter
    const filter = defs.append('filter').attr('id', 'globe-glow');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    filter.append('feComposite').attr('in', 'SourceGraphic').attr('in2', 'blur').attr('operator', 'over');

    // Realistic ocean gradient — deep blue
    const oceanGrad = defs.append('radialGradient').attr('id', 'ocean-grad');
    oceanGrad.append('stop').attr('offset', '0%').attr('stop-color', '#1a4a6e');
    oceanGrad.append('stop').attr('offset', '40%').attr('stop-color', '#14395a');
    oceanGrad.append('stop').attr('offset', '70%').attr('stop-color', '#0e2d4a');
    oceanGrad.append('stop').attr('offset', '100%').attr('stop-color', '#0a1f35');

    // Ocean
    svg.append('circle')
      .attr('class', 'globe-ocean')
      .attr('cx', width / 2)
      .attr('cy', height / 2)
      .attr('r', projection.scale())
      .attr('fill', 'url(#ocean-grad)')
      .attr('stroke', 'none');

    // Graticule — faint blue-white
    svg.append('path')
      .attr('class', 'globe-graticule')
      .attr('fill', 'none')
      .attr('stroke', 'rgba(100, 180, 255, 0.07)')
      .attr('stroke-width', 0.4);

    // Load world data
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(r => r.json())
      .then((world: Topology) => {
        const countries = feature(world, world.objects.countries as any);

        svg.selectAll('.country')
          .data((countries as any).features as GeoJSON.Feature[])
          .enter()
          .append('path')
          .attr('class', 'country')
          .attr('fill', (d: any) => {
            const alpha = numToAlpha[Number(d.id)];
            if (alpha && visitedSet.current.has(alpha)) {
              return getVisitedColor(alpha, 0);
            }
            return '#1e3a2a';
          })
          .attr('stroke', (d: any) => {
            const alpha = numToAlpha[Number(d.id)];
            if (alpha && visitedSet.current.has(alpha)) {
              return 'rgba(255,255,255,0.3)';
            }
            return 'rgba(255,255,255,0.08)';
          })
          .attr('stroke-width', 0.4)
          .style('cursor', 'pointer')
          .on('mouseenter', function (event: MouseEvent, d: any) {
            const alpha = numToAlpha[Number(d.id)];
            const isVisited = alpha && visitedSet.current.has(alpha);
            const name = alpha ? countryNames[alpha] : '';

            if (!isVisited) {
              d3.select(this).attr('fill', '#2a5a3a');
            } else {
              d3.select(this).attr('fill', '#fff').attr('stroke', 'rgba(255,255,255,0.8)');
            }

            const tooltip = tooltipRef.current;
            if (tooltip && name) {
              const count = alpha ? (countryCounts[alpha] || 0) : 0;
              tooltip.innerHTML = isVisited
                ? `<strong>${name}</strong><br/><span style="color:var(--sm-gold)">${count} traveler${count !== 1 ? 's' : ''} visited</span>`
                : `<strong>${name}</strong>`;
              tooltip.style.opacity = '1';
              tooltip.style.left = event.clientX + 12 + 'px';
              tooltip.style.top = event.clientY - 10 + 'px';
            }

            autoRotate.current = false;
          })
          .on('mousemove', function (event: MouseEvent) {
            const tooltip = tooltipRef.current;
            if (tooltip) {
              tooltip.style.left = event.clientX + 12 + 'px';
              tooltip.style.top = event.clientY - 10 + 'px';
            }
          })
          .on('mouseleave', function (_: MouseEvent, d: any) {
            const alpha = numToAlpha[Number(d.id)];
            const isVisited = alpha && visitedSet.current.has(alpha);
            if (isVisited) {
              d3.select(this)
                .attr('fill', getVisitedColor(alpha!, tickRef.current))
                .attr('stroke', 'rgba(255,255,255,0.3)');
            } else {
              d3.select(this).attr('fill', '#1e3a2a');
            }
            const tooltip = tooltipRef.current;
            if (tooltip) tooltip.style.opacity = '0';
            setTimeout(() => { if (!isDragging.current) autoRotate.current = true; }, 2000);
          });

        // Thin subtle rim — no thick band
        svg.append('circle')
          .attr('class', 'globe-rim')
          .attr('cx', width / 2)
          .attr('cy', height / 2)
          .attr('r', projection.scale())
          .attr('fill', 'none')
          .attr('stroke', 'rgba(100, 180, 255, 0.12)')
          .attr('stroke-width', 0.8)
          .attr('filter', 'url(#globe-glow)');

        setLoaded(true);
        render();
      });

    // Drag to rotate
    const drag = d3.drag<SVGSVGElement, unknown>()
      .on('start', () => {
        isDragging.current = true;
        autoRotate.current = false;
      })
      .on('drag', (event) => {
        const k = 0.4;
        rotationRef.current = [
          rotationRef.current[0] + event.dx * k,
          Math.max(-60, Math.min(60, rotationRef.current[1] - event.dy * k)),
          0,
        ];
        render();
      })
      .on('end', () => {
        isDragging.current = false;
        setTimeout(() => { autoRotate.current = true; }, 3000);
      });

    svg.call(drag as any);

    // Auto-rotation + tick for color cycling
    function animate() {
      tickRef.current++;
      if (autoRotate.current) {
        rotationRef.current = [
          rotationRef.current[0] + 0.15,
          rotationRef.current[1],
          0,
        ];
        render();
      }
      frameRef.current = requestAnimationFrame(animate);
    }
    frameRef.current = requestAnimationFrame(animate);

    const observer = new ResizeObserver(() => render());
    observer.observe(node);

    return () => {
      cancelAnimationFrame(frameRef.current);
      observer.disconnect();
      svg.selectAll('*').remove();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="relative w-full aspect-square max-w-[560px] mx-auto">
      {/* Subtle ambient glow — no visible ring */}
      <div
        className="absolute inset-[10%] rounded-full opacity-20 blur-[60px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, #1a4a6e 0%, transparent 70%)' }}
      />
      <svg
        ref={svgRef}
        className={`w-full h-full transition-opacity duration-1000 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        style={{ overflow: 'visible' }}
      />
      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="fixed z-[999] pointer-events-none px-3 py-2 rounded-lg text-sm leading-snug opacity-0 transition-opacity duration-150"
        style={{
          background: 'color-mix(in srgb, var(--sm-bg) 92%, transparent)',
          border: '1px solid var(--sm-border)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        }}
      />
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
