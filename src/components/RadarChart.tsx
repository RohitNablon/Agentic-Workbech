interface RadarChartProps {
    data: {
        label: string
        value: number
    }[]
}

const RadarChart = ({ data }: RadarChartProps) => {
    const centerX = 150
    const centerY = 150
    const radius = 100
    const levels = 5
    const angleSlice = (Math.PI * 2) / data.length

    // Generate polygon points for each level
    const getLevelPoints = (level: number) => {
        const r = (radius / levels) * level
        return data.map((_, i) => {
            const angle = angleSlice * i - Math.PI / 2
            return `${centerX + r * Math.cos(angle)},${centerY + r * Math.sin(angle)}`
        }).join(' ')
    }

    // Generate data polygon points
    const getDataPoints = () => {
        return data.map((d, i) => {
            const angle = angleSlice * i - Math.PI / 2
            const r = (d.value / 100) * radius
            return `${centerX + r * Math.cos(angle)},${centerY + r * Math.sin(angle)}`
        }).join(' ')
    }

    // Generate axis lines
    const getAxisLine = (index: number) => {
        const angle = angleSlice * index - Math.PI / 2
        return {
            x2: centerX + radius * Math.cos(angle),
            y2: centerY + radius * Math.sin(angle)
        }
    }

    // Get label positions
    const getLabelPosition = (index: number) => {
        const angle = angleSlice * index - Math.PI / 2
        const labelRadius = radius + 25
        return {
            x: centerX + labelRadius * Math.cos(angle),
            y: centerY + labelRadius * Math.sin(angle)
        }
    }

    return (
        <div className="flex flex-col items-center">
            <svg width="300" height="300" className="overflow-visible">
                {/* Background grid circles */}
                {[1, 2, 3, 4, 5].map((level) => (
                    <polygon
                        key={level}
                        points={getLevelPoints(level)}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="1"
                    />
                ))}

                {/* Axis lines */}
                {data.map((_, i) => {
                    const { x2, y2 } = getAxisLine(i)
                    return (
                        <line
                            key={i}
                            x1={centerX}
                            y1={centerY}
                            x2={x2}
                            y2={y2}
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="1"
                        />
                    )
                })}

                {/* Data polygon */}
                <polygon
                    points={getDataPoints()}
                    fill="rgba(6, 182, 212, 0.3)"
                    stroke="#06b6d4"
                    strokeWidth="2"
                />

                {/* Data points */}
                {data.map((d, i) => {
                    const angle = angleSlice * i - Math.PI / 2
                    const r = (d.value / 100) * radius
                    const x = centerX + r * Math.cos(angle)
                    const y = centerY + r * Math.sin(angle)
                    return (
                        <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r="5"
                            fill="#06b6d4"
                            stroke="#09090b"
                            strokeWidth="2"
                        />
                    )
                })}

                {/* Labels */}
                {data.map((d, i) => {
                    const { x, y } = getLabelPosition(i)
                    return (
                        <text
                            key={i}
                            x={x}
                            y={y}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="fill-gray-300 text-xs font-medium"
                        >
                            {d.label}
                        </text>
                    )
                })}
            </svg>

            {/* Legend */}
            <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
                {data.map((d, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-primary"></div>
                        <span className="text-gray-400">{d.label}:</span>
                        <span className="text-white font-semibold">{d.value}%</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default RadarChart
