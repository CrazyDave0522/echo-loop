import type { Material } from "@/lib/topic-planner/examples";

// 插画只用来区分示例，方案中的依据另列。
function Glass({
  x,
  y,
  mixed = false,
}: {
  x: number;
  y: number;
  mixed?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="2" cy="29" rx="22" ry="4" fill="#67432b" opacity=".18" />
      <path
        d="M-21-27H21L16 24Q16 29 10 29H-10Q-16 29-16 24Z"
        fill="#fff9e9"
        stroke="#663622"
        strokeWidth="1.8"
      />
      <path
        d="M-18-13H18L14 22Q14 25 9 25H-9Q-14 25-14 22Z"
        fill={mixed ? "#c8844c" : "#ffe0ae"}
      />
      <path
        d="M-18-13Q-7-18 0-13T18-13L16 3C11 12 4-2 1 5S-12-2-16 2Z"
        fill={mixed ? "#b16a3d" : "#783619"}
      />
      <g fill="#ffeed2" opacity=".65">
        <rect
          x="-15"
          y="-19"
          width="13"
          height="13"
          rx="3"
          transform="rotate(-14 -8 -12)"
        />
        <rect
          x="2"
          y="-17"
          width="12"
          height="12"
          rx="3"
          transform="rotate(20 8 -11)"
        />
      </g>
      <path
        d="M-14-10L-12 15"
        stroke="white"
        strokeOpacity=".7"
        strokeLinecap="round"
        strokeWidth="3"
      />
    </g>
  );
}

function Lesson() {
  return (
    <g>
      <rect width="120" height="100" fill="#e1e9ff" />
      {[2, 3].map((parts, index) => (
        <g key={parts} transform={`translate(15 ${index ? 56 : 22})`}>
          <rect width="90" height="22" fill="#fff" />
          <rect
            width={90 / parts}
            height="22"
            fill={index ? "#56b39f" : "#7395ed"}
          />
          <g stroke="#24355b" strokeWidth="1.8" fill="none">
            <rect width="90" height="22" />
            <path d={index ? "M30 0V22M60 0V22" : "M45 0V22"} />
          </g>
        </g>
      ))}
    </g>
  );
}

function Illustration({ source }: { source: Material }) {
  switch (source) {
    case "halves":
    case "thirds":
      return <Lesson />;
    case "speed":
      return (
        <>
          <rect width="120" height="100" fill="#ffddd1" />
          <g stroke="#824630" strokeLinecap="round">
            <path d="M33 0v33" strokeWidth="8" />
            <path d="M86 0v33" strokeWidth="3" />
          </g>
          <Glass x={33} y={60} mixed />
          <Glass x={86} y={60} />
        </>
      );
    case "pair":
      return (
        <>
          <rect width="120" height="100" fill="#f7dfbb" />
          <circle cx="85" cy="27" r="36" fill="#f8cc94" />
          <Glass x={83} y={43} mixed />
          <Glass x={38} y={56} />
        </>
      );
    case "recipe":
    case "cover":
      return (
        <>
          <rect width="120" height="100" fill="#d9e8fa" />
          <g stroke="#2c4363" strokeWidth="2" strokeLinejoin="round">
            <path fill="#fffefa" d="M20 82V31L31 18V12H59V18L70 31V82Z" />
            <path fill="#82adf2" d="M20 31H48L59 18L70 31V82H48V31M31 18H59" />
            <path
              fill="#6f9feb"
              d="M41 55a7 7 0 1 1-14 0q0-4 7-14q7 10 7 14Z"
            />
          </g>
          <g transform="translate(47 37) scale(.75)">
            <Glass x={45} y={34} />
          </g>
        </>
      );
    case "pour":
      return (
        <>
          <rect width="120" height="100" fill="#cde9dc" />
          <Glass x={68} y={58} />
          <path
            d="M31 0Q33 17 53 17Q70 17 70 44"
            fill="none"
            stroke="#854523"
            strokeWidth="5"
          />
          <g transform="rotate(36 34 7)" stroke="#663622" strokeWidth="2">
            <path
              d="M5-17H60L52 18Q52 27 42 27H19Q11 27 10 18Z"
              fill="#fffaf0"
            />
            <path
              d="M14 16Q26 16 56-10L49 16Q48 24 41 24H20Q14 24 14 16"
              stroke="none"
              fill="#854523"
            />
          </g>
        </>
      );
    case "sizes":
      return (
        <>
          <rect width="120" height="100" fill="#ffe2bf" />
          <Glass x={47} y={50} />
          <path
            d="M80 21H96M80 79H96M88 21V79M82 32H88M82 44H88M82 56H88M82 68H88"
            stroke="#69381b"
            strokeWidth="2"
          />
        </>
      );
    case "temperature":
      return (
        <>
          <rect width="120" height="100" fill="#fde2ca" />
          <path
            d="M43 57V22a10 10 0 1 1 20 0v35a17 17 0 1 1-20 0Z"
            fill="#fff"
            stroke="#772d1d"
            strokeWidth="2"
          />
          <path
            d="M53 32V70"
            stroke="#e35e36"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="53" cy="71" r="11" fill="#e35e36" />
          <path
            d="M70 20H83M70 30H77M70 40H83M70 50H77"
            stroke="#772d1d"
            strokeWidth="2"
          />
        </>
      );
    case "gear":
    case "flow":
      return (
        <>
          <rect
            width="120"
            height="100"
            fill={source === "gear" ? "#e4e6fd" : "#d1ebe3"}
          />
          <g stroke="#27354c" strokeWidth="2" strokeLinejoin="round">
            <path d="M86 42Q115 34 107 56L94 67" fill="none" strokeWidth="4" />
            <path
              d="M50 33H84L97 74Q99 80 92 80H44Q37 80 39 73L42 62C19 60 28 36 12 35L14 31C36 32 24 52 45 52Z"
              fill="#fffefd"
            />
            <path d="M47 33H87L79 26H55ZM63 26V21H71V26Z" fill="#43568b" />
          </g>
          {source === "flow" ? (
            <path
              d="M12 36Q5 37 9 73M10 80V84"
              fill="none"
              stroke="#4075bd"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M4 62H35L24 80H14ZM9 81H30"
              fill="#8daaf1"
              stroke="#27354c"
              strokeWidth="2"
            />
          )}
        </>
      );
  }
}

export function SampleArt({ source }: { source: Material }) {
  return (
    <svg aria-hidden viewBox="0 0 120 100" preserveAspectRatio="xMidYMid slice">
      <Illustration source={source} />
    </svg>
  );
}
