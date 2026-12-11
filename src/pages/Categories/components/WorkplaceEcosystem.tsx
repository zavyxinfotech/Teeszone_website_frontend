import React, { useRef } from 'react';
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Building2,
  Briefcase,
  Bell,
  MapPin,
  Wrench,
  Layers,
  Users,
} from 'lucide-react';

interface EcosystemNodeConfig {
  id: string;
  label: string;
  angleDeg: number;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  ringColor: string;
}

const ECOSYSTEM_NODES: EcosystemNodeConfig[] = [
  {
    id: 'corporate-offices',
    label: 'Corporate Offices',
    angleDeg: -65,
    icon: Building2,
    iconColor: 'text-blue-600',
    iconBg: 'bg-blue-50 border-blue-200/80',
    ringColor: '#2563EB',
  },
  {
    id: 'business-organizations',
    label: 'Business Organizations',
    angleDeg: -39,
    icon: Briefcase,
    iconColor: 'text-emerald-600',
    iconBg: 'bg-emerald-50 border-emerald-200/80',
    ringColor: '#059669',
  },
  {
    id: 'hospitality-teams',
    label: 'Hospitality Teams',
    angleDeg: -13,
    icon: Bell,
    iconColor: 'text-amber-600',
    iconBg: 'bg-amber-50 border-amber-200/80',
    ringColor: '#D97706',
  },
  {
    id: 'sales-field-staff',
    label: 'Sales and Field Staff',
    angleDeg: 13,
    icon: MapPin,
    iconColor: 'text-violet-600',
    iconBg: 'bg-violet-50 border-violet-200/80',
    ringColor: '#7C3AED',
  },
  {
    id: 'service-teams',
    label: 'Service Teams',
    angleDeg: 39,
    icon: Wrench,
    iconColor: 'text-sky-600',
    iconBg: 'bg-sky-50 border-sky-200/80',
    ringColor: '#0284C7',
  },
  {
    id: 'workplace-programs',
    label: 'Workplace Uniform Programs',
    angleDeg: 65,
    icon: Layers,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-50 border-orange-200/80',
    ringColor: '#EA580C',
  },
];

// Helper to compute SVG arc path from startAngle to endAngle (degrees, 0 = right)
function describeArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number) {
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;
  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

interface PetalNodeProps {
  node: EcosystemNodeConfig;
  index: number;
  reveal: MotionValue<number>;
  shouldReduceMotion: boolean;
  cx: number;
  cy: number;
  cardRadius: number;
  canvasW: number;
  canvasH: number;
  isMobile?: boolean;
}

const PetalNode: React.FC<PetalNodeProps> = ({
  node,
  index,
  reveal,
  shouldReduceMotion,
  cx,
  cy,
  cardRadius,
  canvasW,
  canvasH,
  isMobile = false,
}) => {
  const Icon = node.icon;
  const rad = (node.angleDeg * Math.PI) / 180;
  const targetX = cx + cardRadius * Math.cos(rad);
  const targetY = cy + cardRadius * Math.sin(rad);

  const start = 0.22 + index * 0.08;
  const end = Math.min(0.98, start + 0.28);

  const opacity = useTransform(reveal, [start, end], [0, 1]);
  const scale = useTransform(reveal, [start, end], [0.72, 1]);
  const offsetX = useTransform(reveal, [start, end], [-Math.cos(rad) * 28, 0]);
  const offsetY = useTransform(reveal, [start, end], [-Math.sin(rad) * 28, 0]);

  const leftPct = (targetX / canvasW) * 100;
  const topPct = (targetY / canvasH) * 100;

  return (
    <motion.div
      style={{
        left: `${leftPct}%`,
        top: `${topPct}%`,
        x: '-50%',
        y: '-50%',
        opacity: shouldReduceMotion ? 1 : opacity,
        scale: shouldReduceMotion ? 1 : scale,
      }}
      className="absolute z-20"
    >
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : {
                x: offsetX,
                y: offsetY,
              }
        }
        whileHover={shouldReduceMotion ? undefined : { y: -4, scale: 1.04 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={`group relative flex flex-col items-center justify-center text-center select-none ${
          isMobile ? 'w-[120px] h-[88px] px-2.5' : 'w-[168px] h-[122px] px-4'
        }`}
      >
        {/* Organic Radial Wedge / Petal SVG Shape oriented along the spoke */}
        <svg
          viewBox="0 0 180 132"
          className="absolute inset-0 w-full h-full overflow-visible pointer-events-none drop-shadow-[0_12px_26px_rgba(32,12,18,0.12)] group-hover:drop-shadow-[0_18px_34px_rgba(128,1,31,0.18)] transition-all duration-300"
          style={{
            transform: `rotate(${node.angleDeg * 0.65}deg)`,
          }}
          aria-hidden="true"
        >
          <path
            d="M 28 30 C 20 14, 34 4, 52 6 L 146 14 C 166 16, 176 32, 174 52 L 170 84 C 168 106, 154 122, 134 124 L 46 126 C 28 126, 16 112, 22 94 Z"
            fill="#FFFFFF"
            stroke="#F3DFE4"
            strokeWidth="1.5"
          />
        </svg>

        {/* Upright Content inside the Wedge */}
        <div className="relative z-10 flex flex-col items-center justify-center gap-1.5">
          <div
            className={`shrink-0 rounded-full border flex items-center justify-center shadow-2xs ${node.iconBg} ${
              isMobile ? 'w-7 h-7' : 'w-10 h-10'
            }`}
          >
            <Icon className={`${node.iconColor} ${isMobile ? 'w-3.5 h-3.5' : 'w-5 h-5'}`} />
          </div>

          <span
            className={`font-heading font-bold text-charcoal-900 leading-tight ${
              isMobile ? 'text-[10.5px] max-w-[96px]' : 'text-[13px] max-w-[132px]'
            }`}
          >
            {node.label}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export const WorkplaceEcosystem: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 24,
    restDelta: 0.001,
  });

  const reveal = useTransform(smoothProgress, [0.05, 0.34, 0.72, 0.96], [0, 1, 1, 0]);

  const centerScale = useTransform(reveal, [0, 0.28], [0.78, 1]);
  const centerOpacity = useTransform(reveal, [0, 0.24], [0, 1]);
  const arcLength = useTransform(reveal, [0.12, 0.56], [0, 1]);
  const spokeOpacity = useTransform(reveal, [0.22, 0.62], [0, 1]);

  const imageOpacity = useTransform(reveal, [0.05, 0.45], [0.74, 1]);
  const imageScale = useTransform(reveal, [0.05, 0.48], [0.96, 1]);
  const imageFilter = useTransform(
    reveal,
    [0.05, 0.48],
    ['brightness(0.84) contrast(0.94) saturate(0.85)', 'brightness(1) contrast(1) saturate(1)']
  );
  const glowOpacity = useTransform(reveal, [0.08, 0.52], [0.18, 0.75]);
  const glowScale = useTransform(reveal, [0.08, 0.52], [0.82, 1.05]);

  // Desktop SVG coordinate space: 720 x 580 (larger, balanced within desktop viewport)
  const dW = 720;
  const dH = 580;
  const dCx = 165;
  const dCy = 290;
  const dArcR = 176;
  const dCardR = 328;

  // Mobile SVG coordinate space: 360 x 460
  const mW = 360;
  const mH = 460;
  const mCx = 68;
  const mCy = 230;
  const mArcR = 104;
  const mCardR = 204;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="corp-uniform-solutions-heading"
      className="relative w-full py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-[#FAF7F2] via-[#FDF9F6] to-[#F7EFF1] overflow-x-clip"
    >
      {/* Subtle ambient background accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#80011F]/[0.03] blur-3xl" />
        <div className="absolute -bottom-24 right-0 w-[440px] h-[440px] rounded-full bg-[#80011F]/[0.035] blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
          {/* LEFT COLUMN: Intro Content (2-line desktop heading) + Team Image with Bottom Wavy Blend */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="text-[11px] sm:text-xs font-heading font-bold uppercase tracking-wider text-burgundy-700 bg-burgundy-50 px-3.5 py-1 rounded-full inline-block">
                WORKPLACE UNIFORM SOLUTIONS
              </span>

              <h2
                id="corp-uniform-solutions-heading"
                className="text-2xl sm:text-3xl lg:text-[32px] xl:text-[36px] font-heading font-extrabold text-charcoal-900 leading-[1.16] tracking-tight"
              >
                Corporate Uniform Solutions
                <br className="hidden lg:inline" />{' '}
                for <span className="text-burgundy-700">Every Workplace</span>
              </h2>

              <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed max-w-lg">
                From branded polo T-shirts to customized workplace apparel, TeesZone supports
                businesses with corporate garment manufacturing and brand customization aligned with
                your organization&apos;s identity.
              </p>

              <div className="w-16 h-[2px] bg-burgundy-700/75 rounded-full" />
            </div>

            {/* Supplied Transparent Team Image with Restrained Burgundy Glow & Smooth Bottom Wavy Design */}
            <div className="relative w-full max-w-[440px] mx-auto lg:mx-0 pt-2 overflow-hidden rounded-b-3xl">
              <motion.div
                aria-hidden="true"
                style={
                  shouldReduceMotion
                    ? { opacity: 0.65 }
                    : { opacity: glowOpacity, scale: glowScale }
                }
                className="absolute inset-x-6 bottom-4 top-8 rounded-full bg-radial from-[#80011F]/22 via-[#80011F]/8 to-transparent blur-2xl pointer-events-none"
              />
              <motion.img
                src="/assets/images/corporate-uniforms-team.png"
                alt="TeesZone corporate uniform team wearing branded navy polo shirts"
                style={
                  shouldReduceMotion
                    ? undefined
                    : {
                        opacity: imageOpacity,
                        scale: imageScale,
                        filter: imageFilter,
                      }
                }
                className="relative z-10 w-full h-auto object-contain select-none drop-shadow-[0_14px_26px_rgba(24,16,20,0.16)]"
                loading="lazy"
                decoding="async"
              />

              {/* Smooth Wavy Bottom Blend hiding the flat cutout edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 leading-none"
              >
                <svg
                  viewBox="0 0 440 56"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-10 sm:h-12 block"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,26 C95,6 190,46 290,22 C355,6 405,28 440,18 L440,56 L0,56 Z"
                    fill="#80011F"
                    fillOpacity="0.16"
                  />
                  <path
                    d="M0,34 C110,14 210,50 315,28 C375,15 415,34 440,26 L440,56 L0,56 Z"
                    fill="#FAF7F2"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Enlarged Circular Industry Ecosystem */}
          <div className="lg:col-span-7 w-full">
            {/* DESKTOP / TABLET RADIAL ECOSYSTEM (sm+) */}
            <div className="hidden sm:block relative w-full max-w-[740px] mx-auto aspect-[720/580]">
              <svg
                viewBox={`0 0 ${dW} ${dH}`}
                className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                aria-hidden="true"
              >
                {/* Soft outer dotted guide arc */}
                <path
                  d={describeArc(dCx, dCy, dArcR + 26, -72, 72)}
                  fill="none"
                  stroke="#80011F"
                  strokeOpacity="0.16"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                />

                {/* Main progressive burgundy curved arc */}
                <motion.path
                  d={describeArc(dCx, dCy, dArcR, -67, 67)}
                  fill="none"
                  stroke="#80011F"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  style={{ pathLength: shouldReduceMotion ? 1 : arcLength }}
                />

                {/* Segmented pointer spokes aligned straight to each wedge center */}
                {ECOSYSTEM_NODES.map((node) => {
                  const rad = (node.angleDeg * Math.PI) / 180;
                  const ax = dCx + dArcR * Math.cos(rad);
                  const ay = dCy + dArcR * Math.sin(rad);
                  const bx = dCx + (dCardR - 72) * Math.cos(rad);
                  const by = dCy + (dCardR - 72) * Math.sin(rad);

                  return (
                    <motion.g
                      key={node.id}
                      style={{ opacity: shouldReduceMotion ? 1 : spokeOpacity }}
                    >
                      <line
                        x1={ax}
                        y1={ay}
                        x2={bx}
                        y2={by}
                        stroke="#80011F"
                        strokeOpacity="0.4"
                        strokeWidth="2"
                        strokeDasharray="3.5 4.5"
                      />
                      <circle
                        cx={ax}
                        cy={ay}
                        r="6.5"
                        fill="#FFFFFF"
                        stroke="#80011F"
                        strokeWidth="2.5"
                      />
                      <circle cx={ax} cy={ay} r="2.3" fill={node.ringColor} />
                    </motion.g>
                  );
                })}
              </svg>

              {/* Central Circular Node: Industry Applications */}
              <motion.div
                style={{
                  left: `${(dCx / dW) * 100}%`,
                  top: `${(dCy / dH) * 100}%`,
                  x: '-50%',
                  y: '-50%',
                  opacity: shouldReduceMotion ? 1 : centerOpacity,
                  scale: shouldReduceMotion ? 1 : centerScale,
                }}
                className="absolute z-30 w-[184px] h-[184px] lg:w-[206px] lg:h-[206px] rounded-full bg-white border-2 border-burgundy-100 shadow-[0_18px_46px_-10px_rgba(128,1,31,0.22),0_4px_14px_rgba(0,0,0,0.06)] flex flex-col items-center justify-center text-center p-4"
              >
                <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-50 via-amber-50 to-emerald-50 border border-slate-200/80 flex items-center justify-center mb-2 shadow-2xs">
                  <Users className="w-7 h-7 text-indigo-600" />
                </div>
                <span className="font-heading font-extrabold text-base lg:text-lg leading-tight text-charcoal-900">
                  Industry
                </span>
                <span className="font-heading font-extrabold text-base lg:text-lg leading-tight text-burgundy-700">
                  Applications
                </span>
              </motion.div>

              {/* 6 Radial Organic Wedge Nodes */}
              {ECOSYSTEM_NODES.map((node, index) => (
                <PetalNode
                  key={node.id}
                  node={node}
                  index={index}
                  reveal={reveal}
                  shouldReduceMotion={shouldReduceMotion}
                  cx={dCx}
                  cy={dCy}
                  cardRadius={dCardR}
                  canvasW={dW}
                  canvasH={dH}
                />
              ))}
            </div>

            {/* MOBILE RADIAL ECOSYSTEM (< sm) */}
            <div className="sm:hidden relative w-full max-w-[360px] mx-auto aspect-[360/460]">
              <svg
                viewBox={`0 0 ${mW} ${mH}`}
                className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                aria-hidden="true"
              >
                <path
                  d={describeArc(mCx, mCy, mArcR + 14, -72, 72)}
                  fill="none"
                  stroke="#80011F"
                  strokeOpacity="0.16"
                  strokeWidth="1.25"
                  strokeDasharray="3 5"
                />
                <motion.path
                  d={describeArc(mCx, mCy, mArcR, -67, 67)}
                  fill="none"
                  stroke="#80011F"
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  style={{ pathLength: shouldReduceMotion ? 1 : arcLength }}
                />

                {ECOSYSTEM_NODES.map((node) => {
                  const rad = (node.angleDeg * Math.PI) / 180;
                  const ax = mCx + mArcR * Math.cos(rad);
                  const ay = mCy + mArcR * Math.sin(rad);
                  const bx = mCx + (mCardR - 48) * Math.cos(rad);
                  const by = mCy + (mCardR - 48) * Math.sin(rad);

                  return (
                    <motion.g
                      key={node.id}
                      style={{ opacity: shouldReduceMotion ? 1 : spokeOpacity }}
                    >
                      <line
                        x1={ax}
                        y1={ay}
                        x2={bx}
                        y2={by}
                        stroke="#80011F"
                        strokeOpacity="0.4"
                        strokeWidth="1.5"
                        strokeDasharray="2.5 3.5"
                      />
                      <circle
                        cx={ax}
                        cy={ay}
                        r="4.5"
                        fill="#FFFFFF"
                        stroke="#80011F"
                        strokeWidth="2"
                      />
                      <circle cx={ax} cy={ay} r="1.8" fill={node.ringColor} />
                    </motion.g>
                  );
                })}
              </svg>

              {/* Central Circle Mobile */}
              <motion.div
                style={{
                  left: `${(mCx / mW) * 100}%`,
                  top: `${(mCy / mH) * 100}%`,
                  x: '-50%',
                  y: '-50%',
                  opacity: shouldReduceMotion ? 1 : centerOpacity,
                  scale: shouldReduceMotion ? 1 : centerScale,
                }}
                className="absolute z-30 w-[108px] h-[108px] rounded-full bg-white border-2 border-burgundy-100 shadow-[0_14px_32px_-8px_rgba(128,1,31,0.22)] flex flex-col items-center justify-center text-center p-2"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-50 via-amber-50 to-emerald-50 border border-slate-200/80 flex items-center justify-center mb-1">
                  <Users className="w-4 h-4 text-indigo-600" />
                </div>
                <span className="font-heading font-extrabold text-[11px] leading-tight text-charcoal-900">
                  Industry
                </span>
                <span className="font-heading font-extrabold text-[11px] leading-tight text-burgundy-700">
                  Applications
                </span>
              </motion.div>

              {ECOSYSTEM_NODES.map((node, index) => (
                <PetalNode
                  key={node.id}
                  node={node}
                  index={index}
                  reveal={reveal}
                  shouldReduceMotion={shouldReduceMotion}
                  cx={mCx}
                  cy={mCy}
                  cardRadius={mCardR}
                  canvasW={mW}
                  canvasH={mH}
                  isMobile
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkplaceEcosystem;
