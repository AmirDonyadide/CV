import type { Locale } from "../Hero/hero.types";

export interface WhatIBuildCopy {
  heading: string;
  supporting: string;
  stages: Array<{
    name: string;
    detail: string;
  }>;
}

export const whatIBuildCopy: Record<Locale, WhatIBuildCopy> = {
  en: {
    heading: "What I Build",
    supporting: "Remote sensing · GIS · Machine learning",
    stages: [
      { name: "Spatial data", detail: "Landsat scenes · terrain · buildings" },
      { name: "Analysis", detail: "Python pipelines · Random Forest · text classification" },
      { name: "Systems", detail: "Flask APIs · Dash · OpenLayers WebGIS" },
    ],
  },
  de: {
    heading: "Was ich entwickle",
    supporting: "Fernerkundung · GIS · Machine Learning",
    stages: [
      { name: "Geodaten", detail: "Landsat-Szenen · Gelände · Gebäude" },
      { name: "Analyse", detail: "Python-Pipelines · Random Forest · Textklassifikation" },
      { name: "Systeme", detail: "Flask-APIs · Dash · OpenLayers-WebGIS" },
    ],
  },
  it: {
    heading: "Cosa realizzo",
    supporting: "Telerilevamento · GIS · Machine learning",
    stages: [
      { name: "Dati spaziali", detail: "Scene Landsat · terreno · edifici" },
      { name: "Analisi", detail: "Pipeline Python · Random Forest · classificazione del testo" },
      { name: "Sistemi", detail: "API Flask · Dash · WebGIS OpenLayers" },
    ],
  },
};
