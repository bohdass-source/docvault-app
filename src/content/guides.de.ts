import type { Guide } from "./guides";
import type { GuideSlug } from "@/lib/site";

export const guidesDe: Record<GuideSlug, Guide> = {
  "personal-document-management": {
    navTitle: "Ratgeber: persönliche Dokumente verwalten",
    label: "Ratgeber",
    title: "Persönliche Dokumente verwalten: ein praktischer Ratgeber",
    description:
      "Was aufbewahren, was läuft ab und wie zu Hause keine Frist mehr verstreicht. Ein klarer Ratgeber für die Verwaltung persönlicher Dokumente.",
    h1: "Persönliche Dokumente verwalten: einmal einrichten, einfach halten",
    intro:
      "Persönliche Dokumentenverwaltung heißt zu wissen, welche Papiere der Haushalt besitzt, wo sie liegen und wann jedes davon ungültig wird. Die ersten beiden Punkte bekommen die meisten hin. Der dritte ist der, der Geld kostet.",
    sections: [
      {
        heading: "Beginnen Sie mit dem, was abläuft",
        paragraphs: [
          "Teilen Sie Ihre Papiere in zwei Stapel: solche mit Enddatum und solche ohne. Eine Geburtsurkunde läuft nicht ab. Reisepass, Führerschein, Aufenthaltstitel, Versicherungspolice und Garantie tun es. Der zweite Stapel ist der kleinere, und nur er braucht ein System.",
        ],
        list: [
          "Identität: Reisepass, Personalausweis, Visum, Aufenthaltstitel",
          "Fahren und Fahrzeug: Führerschein, Zulassung, Hauptuntersuchung, Kfz Versicherung",
          "Versicherungen: Haftpflicht, Hausrat, Reise, Zusatzversicherung",
          "Anschaffungen: Garantien und Gewährleistungsfristen für Geräte und Elektronik",
          "Alles Weitere mit Datum: Mitgliedschaften, Berufszulassungen, Bankkarten",
        ],
      },
      {
        heading: "Kennen Sie die üblichen Laufzeiten",
        paragraphs: [
          "Die Gültigkeit hängt vom Land ab und oft vom Alter bei der Ausstellung. Maßgeblich ist deshalb immer das Datum auf dem Dokument selbst. Zur groben Orientierung:",
        ],
        list: [
          "Reisepässe für Erwachsene gelten häufig 10 Jahre. Pässe für Kinder und junge Erwachsene laufen kürzer, oft 5 oder 6 Jahre.",
          "Viele Länder verlangen einen Pass, der noch 3 bis 6 Monate über die Reise hinaus gültig ist. Die praktische Frist liegt also vor dem aufgedruckten Datum.",
          "Kartenführerscheine in der EU müssen in der Regel alle 10 bis 15 Jahre erneuert werden.",
          "Versicherungen laufen meist ein Jahr und verlängern sich oft automatisch. Wichtig ist dann die Kündigungsfrist.",
          "In der EU beträgt die gesetzliche Gewährleistung für Verbrauchsgüter mindestens 2 Jahre ab Lieferung. Herstellergarantien sind unterschiedlich.",
        ],
      },
      {
        heading: "Geben Sie jedem Datum drei Warnungen",
        paragraphs: [
          "Eine einzige Erinnerung am Stichtag kommt zu spät für alles, dessen Verlängerung Zeit braucht. Bewährt haben sich drei: etwa 90 Tage vorher, wenn noch ein Termin zu bekommen ist, 30 Tage vorher als Anstoß zu handeln und 7 Tage vorher als letzter Hinweis.",
          "Für Dokumente mit langer Bearbeitungszeit, etwa Reisepässe vor dem Sommer, lohnt eine frühere Warnung nach 180 Tagen.",
        ],
      },
      {
        heading: "Legen Sie fest, wer den Überblick behält",
        paragraphs: [
          "Im Haushalt gehören die Dokumente mehreren Personen, den Überblick hat aber meist eine. Halten Sie fest, wem jedes Dokument gehört, und sorgen Sie dafür, dass die Erinnerung bei der Person ankommt, die handelt. Das ist nicht immer der Inhaber. Der Kinderreisepass ist das naheliegende Beispiel.",
        ],
      },
      {
        heading: "Halten Sie das System klein",
        paragraphs: [
          "Eine Liste mit vier Spalten genügt: was es ist, wem es gehört, wann es abläuft und ob Sie erinnert wurden. Führen können Sie sie auf Papier, in einer Tabelle oder in einem Werkzeug, das dafür gebaut ist. Entscheidend ist, dass die Erinnerung Sie erreicht, ohne dass Sie ans Nachsehen denken müssen.",
        ],
      },
    ],
    faq: [
      {
        question: "Was ist persönliche Dokumentenverwaltung?",
        answer:
          "Der Überblick über die Dokumente einer Person oder eines Haushalts: was es ist, wo es liegt und wann es abläuft. In der Praxis brauchen vor allem die Ablaufdaten aktive Aufmerksamkeit.",
      },
      {
        question: "Wie lange sollte ich Dokumente aufbewahren?",
        answer:
          "Das hängt vom Dokument und vom Land ab. Ausweisdokumente sind wichtig, solange sie gültig sind. Für Steuer und Finanzunterlagen gelten gesetzliche Aufbewahrungsfristen, die Ihre Finanzverwaltung veröffentlicht. Dieser Ratgeber behandelt Ablaufdaten, nicht Aufbewahrungsfristen.",
      },
      {
        question: "Brauche ich dafür Software?",
        answer:
          "Nein. Eine Liste auf Papier funktioniert, wenn Sie hineinsehen. Software lohnt sich, sobald sie von selbst erinnert und nichts mehr davon abhängt, dass Sie ans Nachsehen denken.",
      },
    ],
    cta: {
      title: "Lassen Sie die Erinnerungen von selbst laufen",
      body: "DocVault liest das Ablaufdatum aus einem Foto und schreibt Ihnen 90, 30 und 7 Tage vorher. Kostenlos für 5 Dokumente.",
    },
  },

  "personal-document-management-software": {
    navTitle: "Software für persönliche Dokumente",
    label: "Software",
    title: "Software für persönliche Dokumente, die Ablaufdaten im Blick behält",
    description:
      "Die meiste Dokumentensoftware speichert Dateien. DocVault merkt sich, wann persönliche Dokumente ablaufen, und erinnert rechtzeitig. Worauf es ankommt und wie die Möglichkeiten abschneiden.",
    h1: "Software für persönliche Dokumente, bei denen das Datum zählt",
    intro:
      "Die meiste Software zur persönlichen Dokumentenverwaltung ist dafür gebaut, Dateien zu speichern und zu durchsuchen. Das löst das Wiederfinden. Das teurere Problem löst es nicht: zu merken, dass ein Dokument bald abläuft.",
    sections: [
      {
        heading: "Worauf Sie achten sollten",
        list: [
          "Ablaufdaten als eigene Angabe, nicht als Text irgendwo in einer Datei",
          "Erinnerungen, die ankommen, ohne dass Sie die App öffnen",
          "Das Datum wird aus einem Foto gelesen, die Einrichtung dauert so eine Minute pro Dokument",
          "Platz für den ganzen Haushalt, mit einem Vermerk, wem das Dokument gehört",
          "Eine klare Antwort auf die Frage, wo Ihre Scans liegen",
          "Ein Preis, der zu einem Haushalt passt",
        ],
      },
      {
        heading: "Fünf übliche Wege im Vergleich",
        table: {
          head: ["Weg", "Findet ein Dokument", "Kennt das Ablaufdatum", "Erinnert Sie"],
          rows: [
            ["Papierordner", "Wenn es abgeheftet wurde", "Nein", "Nein"],
            ["Cloud Speicher", "Ja, über den Dateinamen", "Nein", "Nein"],
            ["Notizen App", "Ja, über die Suche", "Nur wenn Sie es eintippen", "Nur wenn Sie es von Hand einstellen"],
            ["Tabelle", "Ja", "Ja, eingetippt", "Nein, Sie müssen nachsehen"],
            ["DocVault", "Ja, in einer Liste nach Datum", "Ja, aus einem Foto gelesen", "Ja, standardmäßig drei E‑Mails"],
          ],
        },
      },
      {
        heading: "Wie DocVault es angeht",
        paragraphs: [
          "Sie fotografieren das Dokument. DocVault liest es auf Ihrem Gerät und ermittelt Art und Ablaufdatum. Bei Reisepass und Personalausweis wird die maschinenlesbare Zone gelesen und das Datum mit seiner Prüfziffer abgeglichen. Ein Lesefehler fällt so auf, statt gespeichert zu werden.",
          "Sie bestätigen das Ergebnis, und drei Erinnerungen sind gesetzt: 90, 30 und 7 Tage vor Ablauf. Sie kommen per E‑Mail und erreichen Sie auch dann, wenn Sie die App nie wieder öffnen. Der Scan bleibt verschlüsselt auf Ihrem Handy. In Ihrem Konto liegen nur Name, Art, Inhaber und Datum.",
        ],
      },
      {
        heading: "Was DocVault nicht macht",
        paragraphs: [
          "DocVault ist kein vollständiges Archiv. Es speichert keine PDFs in der Cloud, gibt keine Ordner frei und durchsucht keine Dokumentinhalte. Es behält ablaufende Dokumente im Blick und lässt den Scan auf Ihrem Gerät. Wenn Sie ein allgemeines Dateiarchiv brauchen, nutzen Sie weiter eines und überlassen Sie DocVault die Daten.",
        ],
      },
    ],
    faq: [
      {
        question: "Gibt es kostenlose Software für persönliche Dokumente?",
        answer:
          "DocVault ist für bis zu 5 Dokumente kostenlos, einschließlich Scannen und Erinnerungen per E‑Mail. Premium hebt die Grenze auf.",
      },
      {
        question: "Ist es sicher, damit einen Reisepass zu scannen?",
        answer:
          "Das Foto wird auf Ihrem Gerät verarbeitet und nur dort verschlüsselt gespeichert. Es wird nicht hochgeladen. In Ihrem Konto liegen Name, Art, Inhaber und Ablaufdatum des Dokuments.",
      },
      {
        question: "Funktioniert es ohne Internetverbindung?",
        answer:
          "Das Lesen des Fotos passiert auf Ihrem Gerät. Zum Speichern im Konto und für die Erinnerungen ist eine Verbindung nötig.",
      },
    ],
    cta: {
      title: "Probieren Sie es mit einem Dokument",
      body: "Scannen Sie das Dokument, das Ihnen am meisten Sorgen macht. Das dauert etwa eine Minute, die ersten 5 sind kostenlos.",
    },
  },

  "personal-document-management-system": {
    navTitle: "System für persönliche Dokumente",
    label: "System",
    title: "Ein System für persönliche Dokumente in 5 Schritten",
    description:
      "Ein System für persönliche Dokumente ist eine Routine, die auch in einem Jahr noch funktioniert. Fünf Schritte für Ihren Haushalt, auf Papier oder mit einer App.",
    h1: "Ein System für persönliche Dokumente, das von selbst läuft",
    intro:
      "Ein System ist mehr als ein Ablageort. Es ist eine Routine, die in einem Jahr noch funktioniert, wenn Sie längst nicht mehr daran denken. Für persönliche Dokumente besteht sie aus fünf Teilen.",
    sections: [
      {
        heading: "1. Sammeln, was abläuft",
        paragraphs: [
          "Gehen Sie einmal durch den Haushalt und suchen Sie jedes Dokument mit Enddatum heraus: Pässe, Ausweise, Führerscheine, Aufenthaltstitel, Versicherungen, Garantien, Fahrzeugpapiere. Der Rest bleibt im Ordner. Das System braucht nur, was verfallen kann.",
        ],
      },
      {
        heading: "2. Vier Angaben pro Dokument",
        paragraphs: [
          "Was es ist, wem es gehört, welche Art es ist und wann es abläuft. Mehr ist nicht nötig. Zusätzliche Felder machen die Pflege mühsamer, und ein System, das nicht gepflegt wird, funktioniert nicht mehr.",
        ],
      },
      {
        heading: "3. Vorlaufzeiten festlegen",
        paragraphs: [
          "Entscheiden Sie, wie lange vor Ablauf Sie Bescheid wissen wollen. Drei Warnungen nach 90, 30 und 7 Tagen passen für die meisten Dokumente. Nehmen Sie einen längeren Vorlauf, etwa 180 Tage, für alles, was einen Termin braucht oder saisonale Wartezeiten hat.",
        ],
      },
      {
        heading: "4. Die Person benennen, die handelt",
        paragraphs: [
          "Erinnerungen an niemand Bestimmten werden überlesen. Wählen Sie pro Dokument eine Person, meist die, die sich um den Papierkram kümmert, und sorgen Sie dafür, dass die Erinnerung in ihrem Postfach landet.",
        ],
      },
      {
        heading: "5. Nach der Verlängerung den Kreis schließen",
        paragraphs: [
          "Tragen Sie nach einer Verlängerung sofort das neue Ablaufdatum ein, damit der Zyklus neu beginnt. Entfernen Sie Dokumente, die Sie nicht mehr brauchen. Eine Liste, in der noch das verkaufte Auto steht, gewöhnt Sie daran, sie zu ignorieren.",
        ],
      },
      {
        heading: "Papier, Tabelle oder App",
        paragraphs: [
          "Papier taugt für Schritt 1 und 2 und versagt bei Schritt 3, weil Papier nicht erinnern kann. Eine Tabelle verwaltet die Angaben gut, wartet aber darauf, dass Sie sie öffnen. Ein Kalender kann erinnern, doch drei Einträge pro Dokument von Hand anzulegen ist genau der Schritt, den die meisten auslassen. Eine passende App übernimmt Schritt 2 bis 5.",
        ],
      },
      {
        heading: "Dasselbe System in DocVault",
        list: [
          "Sammeln: jedes Dokument fotografieren",
          "Angaben: Art, Name und Datum werden gelesen, Sie ergänzen, wem es gehört",
          "Vorlaufzeiten: 90, 30 und 7 Tage als Standard, in den Einstellungen änderbar",
          "Wer handelt: die Erinnerungen gehen an Ihre E‑Mail Adresse",
          "Verlängerung: neues Datum eintragen, die Erinnerungen beginnen von vorn",
        ],
      },
    ],
    faq: [
      {
        question: "Wie oft sollte ich das System durchsehen?",
        answer:
          "Einmal im Jahr genügt, wenn die Erinnerungen funktionieren. Nutzen Sie die Durchsicht, um neue Dokumente aufzunehmen und alte zu entfernen.",
      },
      {
        question: "Was ist mit Dokumenten, die nie ablaufen?",
        answer:
          "Bewahren Sie sie sicher auf und lassen Sie sie aus dem Erinnerungssystem heraus. Urkunden brauchen einen Platz, keine Überwachung.",
      },
    ],
    cta: {
      title: "Richten Sie das System an einem Abend ein",
      body: "Scannen Sie die Dokumente Ihres Haushalts nacheinander. Daten und Erinnerungen übernimmt ab dann DocVault.",
    },
  },

  "personal-document-management-software-for-mac": {
    navTitle: "Dokumentenverwaltung für den Mac",
    label: "Für den Mac",
    title: "Software für persönliche Dokumente auf dem Mac",
    description:
      "DocVault läuft im Browser und damit auf dem Mac, ohne Installation. So spielt es mit dem iPhone zusammen, und das kann es nicht.",
    h1: "Persönliche Dokumente auf dem Mac verwalten, ohne etwas zu installieren",
    intro:
      "Wer nach Software für persönliche Dokumente auf dem Mac sucht, möchte die Unterlagen des Haushalts meist an dem Rechner ordnen, den er ohnehin nutzt. DocVault läuft im Browser und funktioniert deshalb auf dem Mac in Safari, Chrome oder Firefox ohne Installationsprogramm.",
    sections: [
      {
        heading: "So funktioniert DocVault auf dem Mac",
        paragraphs: [
          "Öffnen Sie DocVault im Browser und melden Sie sich an. Sie sehen Ihre Dokumente, sortiert danach, was als Nächstes abläuft. Zum Hinzufügen tragen Sie die Angaben ein oder wählen ein Foto des Dokuments von Ihrem Mac. DocVault liest Art und Ablaufdatum aus dem Bild und setzt die Erinnerungen.",
          "Gelesen werden Bilddateien wie JPEG und PNG. PDF Dateien werden noch nicht unterstützt.",
        ],
      },
      {
        heading: "Mit dem iPhone scannen, am Mac nachsehen",
        paragraphs: [
          "Am schnellsten kommt ein Dokument über die Handykamera hinein. Melden Sie sich auf beiden Geräten mit demselben Konto an, dann erscheinen Dokumentliste und Erinnerungen auch auf dem Mac.",
          "Der Scan selbst bleibt auf dem iPhone, denn Scans liegen nur auf dem Gerät, das sie aufgenommen hat. Auf dem Mac sehen Sie Name, Inhaber und Datum, also das, was Sie zum Handeln brauchen.",
        ],
      },
      {
        heading: "Im Dock behalten",
        paragraphs: [
          "Wählen Sie in Safari unter einer aktuellen Version von macOS im Menü Ablage den Punkt Zum Dock hinzufügen. DocVault öffnet sich dann in einem eigenen Fenster, wie eine App.",
        ],
      },
      {
        heading: "Was es nicht ist",
        paragraphs: [
          "DocVault ist keine native Mac App und nicht im Mac App Store. Es durchsucht weder Ihren Ordner Dokumente noch iCloud Drive. Wenn Sie ein Archiv im Finder möchten, passt eine native Dokumentenverwaltung besser. DocVault erledigt eine Aufgabe: wissen, wann etwas abläuft, und Ihnen rechtzeitig Bescheid geben.",
        ],
      },
    ],
    faq: [
      {
        question: "Gibt es eine DocVault App für den Mac?",
        answer:
          "Nein. DocVault ist eine Web App, die unter macOS im Browser läuft. In Safari können Sie sie zum Dock hinzufügen, dann öffnet sie sich in einem eigenen Fenster.",
      },
      {
        question: "Wird zwischen iPhone und Mac synchronisiert?",
        answer:
          "Dokumentliste und Erinnerungen liegen in Ihrem Konto und erscheinen auf jedem Gerät, auf dem Sie sich anmelden. Scans bleiben auf dem Gerät, das sie aufgenommen hat.",
      },
      {
        question: "Welche Browser werden unterstützt?",
        answer: "Aktuelle Versionen von Safari, Chrome, Firefox und Edge.",
      },
    ],
    cta: {
      title: "Jetzt auf dem Mac öffnen",
      body: "Erstellen Sie ein kostenloses Konto und legen Sie das erste Dokument an. Kein Download, keine Karte.",
    },
  },
};

export const comparisonDe: Guide = {
  navTitle: "DocVault und Evernote",
  label: "Vergleich",
  title: "DocVault als Evernote Alternative für Dokumente, die ablaufen",
  description:
    "Evernote speichert Notizen und Scans aller Art. DocVault merkt sich, wann persönliche Dokumente ablaufen, und erinnert vorher. Ein fairer Blick darauf, was wofür passt.",
  h1: "DocVault und Evernote: was passt für Dokumente, die ablaufen",
  intro:
    "Evernote ist eine allgemeine Notizen App und gut darin, Scans, Notizen und Ausschnitte an einem Ort zu halten. DocVault erledigt eine engere Aufgabe: Es behält im Blick, wann persönliche Dokumente ablaufen, und erinnert Sie vorher. Was passt, hängt davon ab, was Sie brauchen.",
  sections: [
    {
      heading: "Gegenüberstellung",
      table: {
        head: ["", "Evernote", "DocVault"],
        rows: [
          ["Gebaut für", "Notizen, Ausschnitte und Dateien aller Art", "Persönliche Dokumente mit Ablaufdatum"],
          ["Scannen mit dem Handy", "Ja", "Ja"],
          ["Liest das Ablaufdatum aus dem Scan", "Nein, Sie notieren es selbst", "Ja, und Sie bestätigen es"],
          ["Erkennt die Dokumentart", "Nein", "Ja, 8 Arten"],
          ["Erinnerungen", "Eine pro Notiz, von Hand gesetzt", "Drei pro Dokument, automatisch gesetzt"],
          ["Wo die Scans liegen", "In Ihrem Konto in der Cloud", "Nur auf Ihrem Gerät, verschlüsselt"],
          ["Suche in Dokumenten", "Ja", "Nein"],
          ["Teilen mit anderen", "Ja", "Noch nicht"],
        ],
      },
    },
    {
      heading: "Wann Evernote die bessere Wahl ist",
      paragraphs: [
        "Wenn Sie einen Ort für alles möchten, auch für Besprechungsnotizen, Rezepte, Belege und Webausschnitte, mit Suche über alles und Zugriff von jedem Gerät, ist eine allgemeine Notizen App das richtige Werkzeug. Ein Ablaufdatum können Sie dort ebenfalls festhalten: in die Notiz schreiben und eine Erinnerung von Hand setzen.",
      ],
    },
    {
      heading: "Wann DocVault die bessere Wahl ist",
      paragraphs: [
        "Wenn Sie vor allem keine Verlängerungsfristen für Pässe, Policen und Garantien des Haushalts mehr verpassen wollen, sind es die Handgriffe, an denen ein allgemeines Werkzeug scheitert. DocVault liest das Datum aus dem Foto, setzt ungefragt drei Erinnerungen und sortiert alles danach, was als Nächstes abläuft. Außerdem landet der Scan auf keinem Server.",
      ],
    },
    {
      heading: "Beides zusammen",
      paragraphs: [
        "Die beiden konkurrieren nicht um dieselbe Aufgabe. Vielen Haushalten ist gedient, wenn das Archiv bleibt, wo es ist, und DocVault nur für die Dokumente dazukommt, die verfallen können.",
      ],
    },
  ],
  note: "Funktionen und Tarife von Evernote ändern sich. Dieser Vergleich gibt unseren Kenntnisstand zum Zeitpunkt des Schreibens wieder. Aktuelle Angaben finden Sie auf der Website von Evernote. Evernote ist eine Marke ihres Inhabers, DocVault steht in keiner Verbindung dazu.",
  faq: [
    {
      question: "Kann Evernote mich erinnern, wenn ein Reisepass abläuft?",
      answer:
        "Sie können einer Notiz von Hand eine Erinnerung hinzufügen. Evernote liest das Ablaufdatum nicht aus dem Scan und setzt keine Erinnerungen für Sie.",
    },
    {
      question: "Kann ich meine Dokumente von Evernote zu DocVault übertragen?",
      answer:
        "Einen Import gibt es nicht. Ein Dokument fügen Sie hinzu, indem Sie es fotografieren oder Name und Datum eintragen. Das dauert etwa eine Minute pro Dokument.",
    },
  ],
  cta: {
    title: "Nehmen Sie die Dokumente auf, die verfallen können",
    body: "Lassen Sie Ihr Archiv, wo es ist. Die Daten behält DocVault im Blick. Kostenlos für 5 Dokumente.",
  },
};
