import type { ExperienceCopyByLocale } from "./experience.types";

export const experienceCopy: ExperienceCopyByLocale = {
  en: {
    heading: "Experience",
    employedAs: "Employed as",
    axisLabel: (firstYear, lastYear) => `Time axis drawn to scale, with a line at the start of each year from ${firstYear} to ${lastYear}. The internship in 2021 fell into the BSc in Tehran. The two posts at KIT began together in July 2025, during the MSc in Milan. The post at SAFE began in August 2026 and goes on today.`,
    studies: { milan: "MSc, Milan", tehran: "BSc, Tehran" },
    roles: [
      {
        id: "safe",
        date: "August 2026 – Present",
        role: "Geospatial Data Engineer",
        employment: "Research Assistant",
        organization: "Leibniz Institute for Financial Research SAFE",
        location: "Frankfurt am Main, Germany",
        responsibilities: [
          "Process geospatial and environmental data in reproducible Python workflows.",
          "Develop a Python pipeline that geocodes company addresses: it parses each address, ranks candidate locations, and records why a match is accepted or left unresolved.",
          "Link company locations to environmental and remote-sensing data."
        ],
        focus: ["Python", "Geospatial data engineering", "Environmental data", "Research computing"],
        current: true,
        axisLabel: "SAFE, Frankfurt",
      },
      {
        id: "iip",
        date: "July 2025 – March 2026",
        role: "GeoSpatial Developer",
        employment: "Research Assistant",
        organization: "IIP, Karlsruhe Institute of Technology (KIT)",
        location: "Karlsruhe, Germany",
        responsibilities: [
          "Built Python pipelines for energy and mobility data.",
          "Analyzed spatial data for energy-demand and decarbonization models.",
          "Built research dashboards with integrated maps."
        ],
        focus: ["Python", "Spatial analysis", "Energy and mobility data", "Dashboards"],
        axisLabel: "IIP, KIT",
      },
      {
        id: "nova",
        date: "July 2025 – December 2025",
        role: "Technical Consultant",
        employment: "Research Assistant",
        organization: "KIT nova",
        location: "Karlsruhe, Germany",
        responsibilities: ["Contributed to web applications, usability, and geospatial visualizations.", "Supported VR/AR projects."],
        focus: ["Web applications", "VR/AR", "Geovisualization", "Digital maps"],
        axisLabel: "KIT nova",
      },
      {
        id: "fartak",
        date: "May 2021 – September 2021",
        role: "Intern",
        organization: "Naghsheh Gostaran Fartak Co.",
        responsibilities: [
          "Supported surveying, photogrammetry, data collection, and spatial analysis.",
          "Created and processed geodata with AutoCAD and GIS tools."
        ],
        focus: ["Surveying", "Photogrammetry", "AutoCAD", "GIS"],
        axisLabel: "Fartak Co.",
      },
    ],
  },
  de: {
    heading: "Erfahrung",
    employedAs: "Angestellt als",
    axisLabel: (firstYear, lastYear) => `Maßstäbliche Zeitachse mit einer Linie am Beginn jedes Jahres von ${firstYear} bis ${lastYear}. Das Praktikum 2021 fiel in das Bachelorstudium in Teheran. Die beiden Stellen am KIT begannen gemeinsam im Juli 2025, während des Masterstudiums in Mailand. Die Stelle bei SAFE begann im August 2026 und dauert an.`,
    studies: { milan: "MSc, Mailand", tehran: "BSc, Teheran" },
    roles: [
      {
        id: "safe",
        date: "August 2026 – heute",
        role: "Data Engineer für Geodaten",
        employment: "Research Assistant",
        organization: "Leibniz Institute for Financial Research SAFE",
        location: "Frankfurt am Main, Deutschland",
        responsibilities: [
          "Geo- und Umweltdaten in reproduzierbaren Python-Workflows verarbeiten.",
          "Python-Pipeline zur Geokodierung von Unternehmensadressen entwickeln: Sie parst jede Adresse, bringt Kandidatenstandorte in eine Rangfolge und hält fest, warum ein Treffer übernommen oder offen gelassen wird.",
          "Unternehmensstandorte mit Umwelt- und Fernerkundungsdaten verknüpfen."
        ],
        focus: ["Python", "Geodaten-Engineering", "Umweltdaten", "Research Computing"],
        current: true,
        axisLabel: "SAFE, Frankfurt",
      },
      {
        id: "iip",
        date: "Juli 2025 – März 2026",
        role: "GIS-Entwickler",
        employment: "Hilfswissenschaftler",
        organization: "IIP, Karlsruher Institut für Technologie (KIT)",
        location: "Karlsruhe, Deutschland",
        responsibilities: [
          "Python-Pipelines für Energie- und Mobilitätsdaten entwickelt.",
          "Räumliche Daten für Energiebedarfs- und Dekarbonisierungsmodelle analysiert.",
          "Forschungsdashboards mit integrierten Karten entwickelt."
        ],
        focus: ["Python", "Räumliche Analyse", "Energie- und Mobilitätsdaten", "Dashboards"],
        axisLabel: "IIP, KIT",
      },
      {
        id: "nova",
        date: "Juli 2025 – Dezember 2025",
        role: "Technischer Berater",
        employment: "Hilfswissenschaftler",
        organization: "KIT nova",
        location: "Karlsruhe, Deutschland",
        responsibilities: ["An Webanwendungen, Benutzerfreundlichkeit und Geovisualisierungen mitgearbeitet.", "VR/AR-Projekte unterstützt."],
        focus: ["Webanwendungen", "VR/AR", "Geovisualisierung", "Digitale Karten"],
        axisLabel: "KIT nova",
      },
      {
        id: "fartak",
        date: "Mai 2021 – September 2021",
        role: "Praktikant",
        organization: "Naghsheh Gostaran Fartak Co.",
        responsibilities: [
          "Bei Vermessung, Photogrammetrie, Datenerhebung und räumlicher Analyse unterstützt.",
          "Geodaten mit AutoCAD und GIS-Werkzeugen erstellt und verarbeitet."
        ],
        focus: ["Vermessung", "Photogrammetrie", "AutoCAD", "GIS"],
        axisLabel: "Fartak Co.",
      },
    ],
  },
  it: {
    heading: "Esperienza",
    employedAs: "Inquadramento:",
    axisLabel: (firstYear, lastYear) => `Asse temporale in scala, con una linea all’inizio di ogni anno dal ${firstYear} al ${lastYear}. Il tirocinio del 2021 si è svolto durante la laurea triennale a Teheran. I due incarichi al KIT sono iniziati insieme nel luglio 2025, durante la laurea magistrale a Milano. L’incarico presso SAFE è iniziato nell’agosto 2026 ed è in corso.`,
    studies: { milan: "MSc, Milano", tehran: "BSc, Teheran" },
    roles: [
      {
        id: "safe",
        date: "agosto 2026 – oggi",
        role: "Data engineer geospaziale",
        employment: "Research Assistant",
        organization: "Leibniz Institute for Financial Research SAFE",
        location: "Francoforte sul Meno, Germania",
        responsibilities: [
          "Elaboro dati geospaziali e ambientali con workflow Python riproducibili.",
          "Sviluppo una pipeline Python per il geocoding di indirizzi aziendali: analizza ogni indirizzo, ordina le posizioni candidate e registra perché una corrispondenza viene accettata o lasciata irrisolta.",
          "Collego sedi aziendali a dati ambientali e di telerilevamento."
        ],
        focus: ["Python", "Data engineering geospaziale", "Dati ambientali", "Research computing"],
        current: true,
        axisLabel: "SAFE, Francoforte",
      },
      {
        id: "iip",
        date: "luglio 2025 – marzo 2026",
        role: "Sviluppatore GIS",
        employment: "Assistente di ricerca",
        organization: "IIP, Karlsruhe Institute of Technology (KIT)",
        location: "Karlsruhe, Germania",
        responsibilities: [
          "Ho sviluppato pipeline Python per dati energetici e di mobilità.",
          "Ho analizzato dati spaziali per modelli di domanda energetica e di decarbonizzazione.",
          "Ho sviluppato dashboard per la ricerca con mappe integrate."
        ],
        focus: ["Python", "Analisi spaziale", "Dati energia e mobilità", "Dashboard"],
        axisLabel: "IIP, KIT",
      },
      {
        id: "nova",
        date: "luglio 2025 – dicembre 2025",
        role: "Consulente tecnico",
        employment: "Assistente di ricerca",
        organization: "KIT nova",
        location: "Karlsruhe, Germania",
        responsibilities: ["Ho contribuito ad applicazioni web, usabilità e visualizzazioni geospaziali.", "Ho supportato progetti VR/AR."],
        focus: ["Applicazioni web", "VR/AR", "Geovisualizzazione", "Mappe digitali"],
        axisLabel: "KIT nova",
      },
      {
        id: "fartak",
        date: "maggio 2021 – settembre 2021",
        role: "Tirocinante",
        organization: "Naghsheh Gostaran Fartak Co.",
        responsibilities: [
          "Ho supportato attività di rilievo, fotogrammetria, raccolta dati e analisi spaziale.",
          "Ho creato ed elaborato dati geospaziali con AutoCAD e strumenti GIS."
        ],
        focus: ["Rilievo", "Fotogrammetria", "AutoCAD", "GIS"],
        axisLabel: "Fartak Co.",
      },
    ],
  },
};
