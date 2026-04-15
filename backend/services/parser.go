package services

import (
	"bytes"
	"fmt"

	"github.com/career-match/backend/models"
	"github.com/ledongthuc/pdf"
)

// ParseResume extracts text from a PDF file at filePath and attempts to structure it
func ParseResume(filePath string) (*models.Resume, error) {
	content, err := readPdf(filePath)
	if err != nil {
		return nil, fmt.Errorf("failed to read pdf: %v", err)
	}

	// MVP parsing heuristics (Mock AI layer for now)
	resume := &models.Resume{
		Name:           "Extracted Candidate Name",
		Skills:         []string{"React", "Node.js", "TypeScript", "Go"},
		Experience:     []string{"Extracted Experience Line 1", "Extracted Experience Line 2"},
		Education:      []string{"University degree info"},
		Projects:       []string{"Career Match MVP"},
		Certifications: []string{"Relevant Certification"},
	}

	// Just checking the content isn't completely empty.
	// In the next phase, this extracted text will be passed to an LLM.
	if len(content) > 0 {
		resume.Name += fmt.Sprintf(" (Parsed %d chars)", len(content))
	}

	return resume, nil
}

func readPdf(path string) (string, error) {
	f, r, err := pdf.Open(path)
	if err != nil {
		return "", err
	}
	defer f.Close()

	var buf bytes.Buffer
	b, err := r.GetPlainText()
	if err != nil {
		return "", err
	}
	buf.ReadFrom(b)
	return buf.String(), nil
}
