import type { SVGAttributes } from 'react';
import { useId } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    const rawId = useId();
    const uid = rawId.replace(/:/g, '');

    return (
        <svg
            {...props}
            viewBox="0 0 256 256"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <linearGradient
                    id={`${uid}-leaf-left`}
                    x1="34"
                    y1="74"
                    x2="128"
                    y2="174"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#5BE0A6" />
                    <stop offset="40%" stopColor="#19825C" />
                    <stop offset="100%" stopColor="#083625" />
                </linearGradient>
                <linearGradient
                    id={`${uid}-leaf-left-hi`}
                    x1="40"
                    y1="78"
                    x2="112"
                    y2="148"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#C9FCE4" stopOpacity="0.72" />
                    <stop offset="55%" stopColor="#34AD80" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#083625" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                    id={`${uid}-leaf-right`}
                    x1="226"
                    y1="40"
                    x2="126"
                    y2="168"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#7CF0BD" />
                    <stop offset="44%" stopColor="#1D8E65" />
                    <stop offset="100%" stopColor="#0A3B29" />
                </linearGradient>
                <linearGradient
                    id={`${uid}-leaf-right-hi`}
                    x1="218"
                    y1="46"
                    x2="136"
                    y2="136"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#E2FFF1" stopOpacity="0.78" />
                    <stop offset="55%" stopColor="#3CC08F" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#0A3B29" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                    id={`${uid}-gold`}
                    x1="64"
                    y1="22"
                    x2="196"
                    y2="232"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#FFF3C9" />
                    <stop offset="30%" stopColor="#E5C57E" />
                    <stop offset="70%" stopColor="#B88E40" />
                    <stop offset="100%" stopColor="#7C5B1E" />
                </linearGradient>
                <linearGradient
                    id={`${uid}-gold-crown-l`}
                    x1="112"
                    y1="20"
                    x2="130"
                    y2="86"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#FFF8DF" />
                    <stop offset="50%" stopColor="#F0D38E" />
                    <stop offset="100%" stopColor="#C49A48" />
                </linearGradient>
                <linearGradient
                    id={`${uid}-gold-crown-r`}
                    x1="128"
                    y1="20"
                    x2="146"
                    y2="86"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#E6C374" />
                    <stop offset="55%" stopColor="#B88E3F" />
                    <stop offset="100%" stopColor="#7D5C1E" />
                </linearGradient>
                <linearGradient
                    id={`${uid}-stem`}
                    x1="128"
                    y1="74"
                    x2="128"
                    y2="202"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0%" stopColor="#F5DC9B" />
                    <stop offset="38%" stopColor="#C7A054" />
                    <stop offset="75%" stopColor="#1B6B4D" />
                    <stop offset="100%" stopColor="#0A3928" />
                </linearGradient>
            </defs>

            <path
                d="M125 168C83 166 43 139 30 93C27.6 84.5 34.4 76.6 43 78.7C87.5 89.2 120.8 118.2 127 164.5C127.3 166.5 126.3 168.1 125 168Z"
                fill={`url(#${uid}-leaf-left)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="3.4"
                strokeLinejoin="round"
            />
            <path
                d="M41 84C76 93 103 116 118 152C95 138 64 114 41 84Z"
                fill={`url(#${uid}-leaf-left-hi)`}
            />
            <path
                d="M47 88C74 104 98 128 121 160"
                stroke="#F5E2AC"
                strokeOpacity="0.78"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            <path
                d="M68 102C76 101 83 102 89 105M82 115C91 114 98 115 104 119M65 114C68 122 72 129 78 134"
                stroke="#D4FCE9"
                strokeOpacity="0.45"
                strokeWidth="1.7"
                strokeLinecap="round"
            />

            <path
                d="M130 144C134 96 167 56 218 40C226.4 37.4 234 45 231.3 53.4C215.5 103.5 178.5 139.2 132.4 146.4C130.7 146.7 129.9 145.6 130 144Z"
                fill={`url(#${uid}-leaf-right)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="3.4"
                strokeLinejoin="round"
            />
            <path
                d="M220 46C184 61 155 91 138 134C161 121 195 92 220 46Z"
                fill={`url(#${uid}-leaf-right-hi)`}
            />
            <path
                d="M217 49C185 69 158 98 135 139"
                stroke="#F7E6B7"
                strokeOpacity="0.82"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <path
                d="M192 65C184 65 177 67 171 71M175 83C166 83 158 86 152 91M195 82C191 91 186 98 180 105"
                stroke="#DEFEF0"
                strokeOpacity="0.48"
                strokeWidth="1.7"
                strokeLinecap="round"
            />

            <path
                d="M133 184C159 184 184 170 198 147C200.5 142.8 197.4 137.4 192.5 137.8C164 140.2 143 155.5 131.8 181.2C131.2 182.6 131.8 184 133 184Z"
                fill={`url(#${uid}-leaf-right)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="2.8"
                strokeLinejoin="round"
            />
            <path
                d="M190 144C172 154 154 166 137 179"
                stroke="#F3DFA6"
                strokeOpacity="0.72"
                strokeWidth="2"
                strokeLinecap="round"
            />

            <path
                d="M124.2 79L122 195.5C122 199 124.7 201.5 128 201.5C131.3 201.5 134 199 134 195.5L131.8 79H124.2Z"
                fill={`url(#${uid}-stem)`}
                stroke={`url(#${uid}-gold)`}
                strokeWidth="1.8"
                strokeLinejoin="round"
            />
            <path
                d="M126.4 83L125.4 192"
                stroke="#FFF5D4"
                strokeOpacity="0.55"
                strokeWidth="1.4"
                strokeLinecap="round"
            />

            <path
                d="M128 21C114 40 109 57 113.5 71.5C116.2 80 121.6 84 128 84V21Z"
                fill={`url(#${uid}-gold-crown-l)`}
            />
            <path
                d="M128 21C142 40 147 57 142.5 71.5C139.8 80 134.4 84 128 84V21Z"
                fill={`url(#${uid}-gold-crown-r)`}
            />
            <path
                d="M128 21C142 40 147 57 142.5 71.5C139.8 80 134.4 84 128 84C121.6 84 116.2 80 113.5 71.5C109 57 114 40 128 21Z"
                stroke="#7E5C1E"
                strokeWidth="2.4"
                strokeLinejoin="round"
            />
            <path
                d="M128 38C134.5 47.5 136.8 56.5 134.5 64C133.1 68.6 130.7 71 128 71C125.3 71 122.9 68.6 121.5 64C119.2 56.5 121.5 47.5 128 38Z"
                fill={`url(#${uid}-leaf-right)`}
                stroke="#FFF3CB"
                strokeWidth="1.6"
                strokeLinejoin="round"
            />
            <circle
                cx="126.5"
                cy="54"
                r="2.2"
                fill="#E9FFF4"
                fillOpacity="0.85"
            />

            <path
                d="M64 196C88 215 168 215 192 196"
                stroke={`url(#${uid}-gold)`}
                strokeWidth="8"
                strokeLinecap="round"
            />
            <path
                d="M67 195C90 212 166 212 189 195"
                stroke="#FFF7D8"
                strokeOpacity="0.58"
                strokeWidth="2"
                strokeLinecap="round"
            />

            <path
                d="M84 216C106 231 150 231 172 216"
                stroke={`url(#${uid}-leaf-right)`}
                strokeWidth="6.8"
                strokeLinecap="round"
            />
            <path
                d="M86 215.5C107 229 149 229 170 215.5"
                stroke={`url(#${uid}-gold-crown-l)`}
                strokeOpacity="0.72"
                strokeWidth="1.8"
                strokeLinecap="round"
            />

            <circle
                cx="50"
                cy="182"
                r="5"
                fill={`url(#${uid}-gold-crown-l)`}
                stroke="#7A5A1F"
                strokeWidth="1.8"
            />
            <circle
                cx="206"
                cy="182"
                r="5"
                fill={`url(#${uid}-gold-crown-l)`}
                stroke="#7A5A1F"
                strokeWidth="1.8"
            />
        </svg>
    );
}
