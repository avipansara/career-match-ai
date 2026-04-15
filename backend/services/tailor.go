package services

import (
	"context"
	"encoding/json"
	"fmt"
	"os"

	"github.com/career-match/backend/models"
	openai "github.com/sashabaranov/go-openai"
)

// TailorResume calls OpenAI to rewrite bullets bridging the missing keywords
func TailorResume(resume *models.Resume, match *models.MatchResult) (*models.TailorResponse, error) {
	apiKey := os.Getenv("OPENAI_API_KEY")
	if apiKey == "" {
		// Fallback mock if no API key is provided, so they can test the UI natively
		return getMockTailoredResponse(resume, match), nil
		// In a production app, we would return a strict error here.
		// return nil, fmt.Errorf("OPENAI_API_KEY is not set in environment")
	}

	client := openai.NewClient(apiKey)

	prompt := fmt.Sprintf(`You are an expert technical recruiter and resume writer. 
I have a list of resume experience points:
%v

The candidate is missing the following keywords for a target job: %v

Rewrite these bullet points to organically integrate the missing keywords where appropriate. Do not fabricate lies, just rephrase their existing engineering experience to capture these keywords.
Output strictly as a JSON array of objects with "original" and "optimized" keys.`, resume.Experience, match.MissingKeywords)

	resp, err := client.CreateChatCompletion(
		context.Background(),
		openai.ChatCompletionRequest{
			Model: openai.GPT3Dot5Turbo,
			Messages: []openai.ChatCompletionMessage{
				{
					Role:    openai.ChatMessageRoleSystem,
					Content: "You output valid JSON arrays strictly following this schema: [{\"original\": \"...\", \"optimized\": \"...\"}]",
				},
				{
					Role:    openai.ChatMessageRoleUser,
					Content: prompt,
				},
			},
		},
	)

	if err != nil {
		return nil, fmt.Errorf("LLM error: %v", err)
	}

	rawJSON := resp.Choices[0].Message.Content

	var bullets []models.TailoredBullet
	err = json.Unmarshal([]byte(rawJSON), &bullets)
	if err != nil {
		return nil, fmt.Errorf("failed to parse LLM JSON: %v. Raw text: %s", err, rawJSON)
	}

	return &models.TailorResponse{
		Name:           resume.Name,
		Skills:         resume.Skills,
		Experience:     bullets,
		Education:      resume.Education,
		Projects:       resume.Projects,
		Certifications: resume.Certifications,
	}, nil
}

func getMockTailoredResponse(resume *models.Resume, match *models.MatchResult) *models.TailorResponse {
	var resp []models.TailoredBullet
	for _, exp := range resume.Experience {
		resp = append(resp, models.TailoredBullet{
			Original:  exp,
			Optimized: fmt.Sprintf("%s (Optimized specifically to highlight %v experience)", exp, match.MissingKeywords),
		})
	}
	return &models.TailorResponse{
		Name:           resume.Name,
		Skills:         resume.Skills,
		Experience:     resp,
		Education:      resume.Education,
		Projects:       resume.Projects,
		Certifications: resume.Certifications,
	}
}
