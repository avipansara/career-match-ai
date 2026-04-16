import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register Inter font for premium look
Font.register({
  family: 'Inter',
  fonts: [
    { src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfMZhrib2Bg-4.ttf', fontWeight: 400 },
    { src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fMZhrib2Bg-4.ttf', fontWeight: 600 },
    { src: 'https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZhrib2Bg-4.ttf', fontWeight: 700 },
  ],
});

// ─── Styles ────────────────────────────────────────────
const styles = StyleSheet.create({
  page: {
    fontFamily: 'Inter',
    fontSize: 10,
    padding: 40,
    color: '#1a1a1a',
    lineHeight: 1.5,
  },
  headerName: {
    fontSize: 22,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  headerContact: {
    fontSize: 9,
    color: '#6b7280',
    marginBottom: 16,
  },
  divider: {
    borderBottomWidth: 1.5,
    borderBottomColor: '#8b5cf6',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: '#8b5cf6',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 6,
    marginTop: 12,
  },
  sectionDivider: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#e5e7eb',
    marginBottom: 8,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  skillChip: {
    backgroundColor: '#f3f0ff',
    color: '#5b21b6',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: 600,
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 5,
    paddingLeft: 4,
  },
  bulletDot: {
    width: 14,
    fontSize: 10,
    color: '#8b5cf6',
  },
  bulletText: {
    flex: 1,
    fontSize: 10,
    color: '#374151',
    lineHeight: 1.6,
  },
  listItem: {
    fontSize: 10,
    color: '#374151',
    marginBottom: 4,
    lineHeight: 1.5,
    paddingLeft: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 7,
    color: '#d1d5db',
  },
});

// ─── Types ─────────────────────────────────────────────
export interface ResumeDocumentData {
  name?: string;
  contact?: string;
  skills?: string[];
  experience?: string[];
  education?: string[];
  projects?: string[];
  certifications?: string[];
}

interface ResumeDocumentProps {
  data: ResumeDocumentData;
}

// ─── PDF Document Component ────────────────────────────
export function ResumeDocument({ data }: ResumeDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* Header */}
        {data.name && <Text style={styles.headerName}>{data.name}</Text>}
        {data.contact && <Text style={styles.headerContact}>{data.contact}</Text>}
        <View style={styles.divider} />

        {/* Skills */}
        {data.skills && data.skills.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.sectionDivider} />
            <View style={styles.skillsRow}>
              {data.skills.map((skill, i) => (
                <Text key={i} style={styles.skillChip}>{skill}</Text>
              ))}
            </View>
          </View>
        )}

        {/* Experience */}
        {data.experience && data.experience.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            <View style={styles.sectionDivider} />
            {data.experience.map((bullet, i) => (
              <View key={i} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{bullet}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Education</Text>
            <View style={styles.sectionDivider} />
            {data.education.map((edu, i) => (
              <Text key={i} style={styles.listItem}>{edu}</Text>
            ))}
          </View>
        )}

        {/* Projects */}
        {data.projects && data.projects.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Projects</Text>
            <View style={styles.sectionDivider} />
            {data.projects.map((proj, i) => (
              <View key={i} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>▸</Text>
                <Text style={styles.bulletText}>{proj}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Certifications</Text>
            <View style={styles.sectionDivider} />
            {data.certifications.map((cert, i) => (
              <Text key={i} style={styles.listItem}>{cert}</Text>
            ))}
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Generated with CareerMatch AI • ATS-Optimized
        </Text>
      </Page>
    </Document>
  );
}
