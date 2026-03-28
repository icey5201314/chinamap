"use client";

import React, { useEffect, useState, useMemo } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";
import { User, Cloud, Landmark, TrendingUp } from "lucide-react";
import { renderToString } from "react-dom/server";

export default function ChinaMap({ initialData = [] }) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Fetch and register the China GeoJSON asynchronously
    const fetchMapData = async () => {
      try {
        const response = await fetch("/data/china.json");
        const chinaJson = await response.json();
        echarts.registerMap("china", chinaJson);
        setIsReady(true);
      } catch (error) {
        console.error("Failed to load map data:", error);
      }
    };

    fetchMapData();
  }, []);

  const option = useMemo(() => {
    if (!isReady) return {};

    // Map city data to scatter points format
    const scatterData = initialData.map((city) => ({
      name: city.name,
      value: [...city.coordinates, city], // Store city object as 3rd coordinate for tooltip access
    }));

    return {
      tooltip: {
        show: true,
        trigger: "item",
        backgroundColor: "transparent",
        borderColor: "transparent",
        borderWidth: 0,
        padding: 0,
        extraCssText: "box-shadow: none;",
        formatter: () => "", // Default to empty invisible tooltip for map regions
      },
      geo: {
        map: "china",
        roam: true, // Allow zoom and drag
        scaleLimit: { min: 1, max: 4 },
        layoutCenter: ["50%", "50%"],
        layoutSize: "100%",
        label: {
          show: true,
          color: "#94a3b8",
          fontSize: 10,
        },
        itemStyle: {
          areaColor: "#f1f5f9", // Very light greyish blue
          borderColor: "#cbd5e1", // Slate 300
          borderWidth: 1,
        },
        emphasis: {
          itemStyle: {
            areaColor: "#dbeafe", // Light blue on hover
            borderColor: "#93c5fd",
            borderWidth: 1.5,
            shadowColor: "rgba(147, 197, 253, 0.5)",
            shadowBlur: 10,
          },
          label: {
            show: true,
            color: "#1e40af",
            fontWeight: "bold",
            fontSize: 12,
          },
        },
      },
      series: [
        // Map series used if we wanted to color provinces by data. 
        // Here we rely mostly on geo component for the base map, but can add a map series if needed.
        {
          type: "map",
          map: "china",
          geoIndex: 0,
          data: [],
        },
        // Scatter series for cities with ripple effect
        {
          name: "城市信息",
          type: "effectScatter",
          coordinateSystem: "geo",
          tooltip: {
            show: true,
            trigger: "item",
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            borderColor: "#e2e8f0", // Tailwind slate-200
            borderWidth: 1,
            padding: 0,
            borderRadius: 12,
            extraCssText: "box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1); backdrop-filter: blur(8px);",
            formatter: (params) => {
              const city = params.data.value[2];
              const iconStyle = { width: 16, height: 16, strokeWidth: 2, marginRight: 8, stroke: "#3b82f6" };
              const PopIcon = renderToString(<User style={iconStyle} />);
              const WeatherIcon = renderToString(<Cloud style={iconStyle} />);
              const GdpIcon = renderToString(<TrendingUp style={iconStyle} />);
              const AttractionsIcon = renderToString(<Landmark style={{...iconStyle, alignSelf: "flex-start", marginTop: 2}} />);

              return `
                <div style="padding: 16px; min-width: 240px; font-family: ui-sans-serif, system-ui, sans-serif;">
                  <div style="border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 12px;">
                    <h3 style="margin: 0; font-size: 18px; font-weight: 700; color: #0f172a; display: flex; align-items: center; justify-content: space-between;">
                      ${city.name}
                      <span style="font-size: 12px; font-weight: 500; background-color: #eff6ff; color: #2563eb; padding: 2px 8px; border-radius: 9999px;">
                        ${city.type}
                      </span>
                    </h3>
                  </div>
                  
                  <div style="display: flex; flex-direction: column; gap: 8px;">
                    <div style="display: flex; align-items: center; font-size: 14px; color: #475569;">
                      ${PopIcon} <span><strong>人口:</strong> ${city.population}</span>
                    </div>
                    <div style="display: flex; align-items: center; font-size: 14px; color: #475569;">
                      ${WeatherIcon} <span><strong>天气:</strong> ${city.weather}</span>
                    </div>
                    <div style="display: flex; align-items: center; font-size: 14px; color: #475569;">
                      ${GdpIcon} <span><strong>2025 GDP:</strong> ${city.gdp_2025}</span>
                    </div>
                    <div style="display: flex; align-items: flex-start; font-size: 14px; color: #475569;">
                      ${AttractionsIcon}
                      <div style="display: flex; flex-direction: column;">
                        <strong>主要景点:</strong>
                        <span style="font-size: 13px; color: #64748b; margin-top: 2px;">
                          ${city.attractions.join(" / ")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }
          },
          data: scatterData,
          symbolSize: 10,
          showEffectOn: "render",
          rippleEffect: {
            brushType: "stroke",
            scale: 3,
          },
          label: {
            formatter: "{b}",
            position: "right",
            show: false, // hide label by default, wait for hover
          },
          itemStyle: {
            color: "#3b82f6", // Blue 500
            shadowBlur: 10,
            shadowColor: "#3b82f6",
          },
          emphasis: {
            scale: true,
            itemStyle: {
              color: "#2563eb",
            },
            label: {
              show: true,
              color: "#1e3a8a",
              fontWeight: "600",
              backgroundColor: "rgba(255,255,255,0.7)",
              padding: [4, 6],
              borderRadius: 4,
            }
          },
          zlevel: 1,
        },
      ],
    };
  }, [isReady]);

  if (!isReady) {
    return (
      <div className="flex items-center justify-center w-full h-full min-h-[500px] bg-slate-50/50 rounded-xl border border-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">加载地图数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[850px] rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200 shadow-sm relative overflow-hidden">
      <ReactECharts
        option={option}
        style={{ height: "100%", width: "100%" }}
        opts={{ renderer: "canvas" }} // use canvas for better performance with maps
      />
    </div>
  );
}
