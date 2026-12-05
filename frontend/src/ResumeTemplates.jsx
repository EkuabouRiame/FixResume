import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet
} from "@react-pdf/renderer";

import { RESUME_SECTIONS } from "./resumeParser";

export default function ResumeTemplates({
  resume,
  template = "modern",
  accent = "#2563eb",
  font = "Helvetica"
}) {
  const classic = template === "classic";
  const premium = template === "premium";
  const minimal = template === "minimal";

  const color = classic ? "#111827" : accent;

  const styles = StyleSheet.create({
    page: {
      padding: 35,
      fontFamily: font,
      fontSize: 10,
      lineHeight: 1.5,
      color: "#1e293b",
      backgroundColor: "#ffffff"
    },

    header: {
      marginBottom: 18,
      paddingBottom: 12,
      borderBottomWidth: minimal ? 0 : 1.5,
      borderBottomColor: color,
      textAlign: classic ? "center" : "left"
    },

    name: {
      fontSize: 25,
      fontWeight: "bold",
      color: color,
      marginBottom: 5
    },

    title: {
      fontSize: 12,
      color: "#475569",
      marginBottom: 5
    },

    contact: {
      fontSize: 9,
      color: "#475569",
      lineHeight: 1.5
    },

    section: {
      marginBottom: 13
    },

    heading: {
      fontSize: 11,
      fontWeight: "bold",
      color: color,
      marginBottom: 6,
      paddingBottom: 3,
      borderBottomWidth: minimal ? 0 : 0.6,
      borderBottomColor: color
    },

    content: {
      fontSize: 10,
      lineHeight: 1.5
    },

    columns: {
      flexDirection: "row",
      alignItems: "stretch"
    },

    sidebar: {
      width: "31%",
      backgroundColor: color,
      padding: 13,
      color: "#ffffff"
    },

    main: {
      width: "69%",
      paddingLeft: 18
    },

    sideHeading: {
      fontSize: 10,
      fontWeight: "bold",
      color: "#ffffff",
      marginBottom: 7,
      marginTop: 10
    },

    sideContent: {
      fontSize: 9,
      color: "#ffffff",
      lineHeight: 1.5
    },

    footer: {
      position: "absolute",
      bottom: 14,
      left: 35,
      right: 35,
      textAlign: "center",
      fontSize: 8,
      color: "#94a3b8"
    }
  });

  const sidebarKeys = [
    "technicalSkills",
    "softSkills",
    "languages"
  ];

  function renderSection(key, label) {
    if (!resume[key]?.trim()) return null;

    return (
      <View key={key} style={styles.section}>
        <Text style={styles.heading} minPresenceAhead={30}>
          {label.toUpperCase()}
        </Text>

        <Text style={styles.content}>
          {resume[key]}
        </Text>
      </View>
    );
  }

  return (
    <Document title={`${resume.name || "Professional"} Resume`}>
      <Page size="A4" style={styles.page} wrap>

        <View style={styles.header}>
          <Text style={styles.name}>
            {resume.name || "Your Name"}
          </Text>

          {resume.title && (
            <Text style={styles.title}>
              {resume.title}
            </Text>
          )}

          {!premium && resume.contact && (
            <Text style={styles.contact}>
              {resume.contact}
            </Text>
          )}
        </View>

        {premium ? (
          <View style={styles.columns}>

            <View style={styles.sidebar}>

              {resume.contact && (
                <View>
                  <Text style={styles.sideHeading}>
                    CONTACT
                  </Text>

                  <Text style={styles.sideContent}>
                    {resume.contact}
                  </Text>
                </View>
              )}

              {RESUME_SECTIONS
                .filter(([key]) => sidebarKeys.includes(key))
                .map(([key, label]) =>
                  resume[key]?.trim() ? (
                    <View key={key}>
                      <Text style={styles.sideHeading}>
                        {label.toUpperCase()}
                      </Text>

                      <Text style={styles.sideContent}>
                        {resume[key]}
                      </Text>
                    </View>
                  ) : null
                )}

            </View>

            <View style={styles.main}>
              {RESUME_SECTIONS
                .filter(([key]) => !sidebarKeys.includes(key))
                .map(([key, label]) =>
                  renderSection(key, label)
                )}
            </View>

          </View>
        ) : (
          <View>
            {RESUME_SECTIONS.map(([key, label]) =>
              renderSection(key, label)
            )}
          </View>
        )}

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            `${pageNumber} / ${totalPages}`
          }
        />

      </Page>
    </Document>
  );
}
