package api

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"

	"github.com/career-match/backend/models"
	"github.com/career-match/backend/services"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

const uploadDir = "./uploads"

func SetupRoutes(r *gin.Engine) {
	// Ensure uploads directory exists
	if err := os.MkdirAll(uploadDir, os.ModePerm); err != nil {
		panic(err)
	}

	// Create route to serve PDFs natively to frontend
	r.Static("/uploads", uploadDir)

	api := r.Group("/api")
	{
		api.POST("/resume/upload", uploadResume)
		api.POST("/resume/parse", parseResume)
		api.POST("/job", submitJob)
		api.POST("/match", executeMatch)
		api.POST("/tailor", executeTailor)
	}
}

func uploadResume(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	resumeID := uuid.New().String()
	ext := filepath.Ext(file.Filename)
	filename := fmt.Sprintf("%s%s", resumeID, ext)
	
	savePath := filepath.Join(uploadDir, filename)
	if err := c.SaveUploadedFile(file, savePath); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file"})
		return
	}

	c.JSON(http.StatusOK, models.UploadResponse{
		ResumeID: resumeID,
	})
}

func parseResume(c *gin.Context) {
	var req models.ParseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	if req.ResumeID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "resume_id is required"})
		return
	}

	// Assuming all uploads for MVP are PDFs for now (.pdf)
	filePath := filepath.Join(uploadDir, req.ResumeID+".pdf")
	if _, err := os.Stat(filePath); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Resume file not found"})
		return
	}

	resumeData, err := services.ParseResume(filePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse resume: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, resumeData)
}

func submitJob(c *gin.Context) {
	var req models.JobRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	if req.Type == "" || req.Content == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "type and content are required"})
		return
	}

	jobID := uuid.New().String()
	
	// Simply generated successful job_id for MVP mock.
	// In phase 3, we will persist this to DB or process URL content.
	
	c.JSON(http.StatusOK, models.JobResponse{
		JobID: jobID,
	})
}

func executeMatch(c *gin.Context) {
	var req models.MatchRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	if req.ResumeID == "" || req.JobID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "resume_id and job_id are required"})
		return
	}

	// 1. Re-parse Resume (MVP simplified architecture)
	filePath := filepath.Join(uploadDir, req.ResumeID+".pdf")
	if _, err := os.Stat(filePath); os.IsNotExist(err) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Resume file not found. Have you uploaded it?"})
		return
	}
	resumeData, err := services.ParseResume(filePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse resume: " + err.Error()})
		return
	}

	// 2. Parse Job 
	jobData, err := services.ParseJob(req.JobID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse job: " + err.Error()})
		return
	}

	// 3. Execute Core Heuristics match
	matchResult := services.CalculateMatch(resumeData, jobData)

	c.JSON(http.StatusOK, matchResult)
}

func executeTailor(c *gin.Context) {
	var req models.TailorRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid JSON format: " + err.Error()})
		return
	}

	if req.ResumeID == "" || req.JobID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Missing resume_id or job_id"})
		return
	}

	filePath := filepath.Join(uploadDir, req.ResumeID+".pdf")
	resumeData, err := services.ParseResume(filePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load resume"})
		return
	}

	jobData, err := services.ParseJob(req.JobID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load job"})
		return
	}

	matchResult := services.CalculateMatch(resumeData, jobData)
	tailoredResponse, err := services.TailorResume(resumeData, matchResult)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, tailoredResponse)
}
