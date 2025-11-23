// Rating System Component - Customer Feedback & Service Rating
class RatingSystem {
    static show(serviceRequestId, customerName = 'Customer') {
        const ratingHtml = `
            <div class="rating-overlay">
                <div class="rating-modal">
                    <div class="rating-header">
                        <h3><i class="fas fa-star"></i> Rate Our Service</h3>
                        <button class="btn-close" onclick="RatingSystem.hide()">&times;</button>
                    </div>
                    
                    <div class="rating-content">
                        <p>Hi ${customerName}, how would you rate our service?</p>
                        
                        <form id="ratingForm" onsubmit="RatingSystem.handleSubmit(event)">
                            <input type="hidden" id="serviceRequestId" value="${serviceRequestId}">
                            
                            <div class="rating-stars">
                                <div class="stars-container">
                                    ${[1,2,3,4,5].map(star => `
                                        <span class="star" data-rating="${star}" onclick="RatingSystem.selectRating(${star})">
                                            <i class="fas fa-star"></i>
                                        </span>
                                    `).join('')}
                                </div>
                                <div class="rating-text" id="ratingText">Click to rate</div>
                            </div>
                            
                            <div class="form-group">
                                <label for="comment">Additional Comments (Optional)</label>
                                <textarea id="comment" name="comment" rows="4" 
                                          placeholder="Tell us about your experience..."></textarea>
                            </div>
                            
                            <div class="rating-actions">
                                <button type="button" class="btn btn-secondary" onclick="RatingSystem.hide()">Skip</button>
                                <button type="submit" class="btn btn-primary" id="submitRating" disabled>
                                    Submit Rating
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        `;
        
        this.addRatingStyles();
        document.body.insertAdjacentHTML('beforeend', ratingHtml);
    }
    
    static selectRating(rating) {
        // Update visual stars
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('selected');
            } else {
                star.classList.remove('selected');
            }
        });
        
        // Update rating text
        const ratingTexts = {
            1: 'Poor - Needs improvement',
            2: 'Fair - Below expectations', 
            3: 'Good - Meets expectations',
            4: 'Very Good - Exceeds expectations',
            5: 'Excellent - Outstanding service'
        };
        
        document.getElementById('ratingText').textContent = ratingTexts[rating];
        document.getElementById('submitRating').disabled = false;
        
        // Store selected rating
        this.selectedRating = rating;
    }
    
    static async handleSubmit(event) {
        event.preventDefault();
        
        const serviceRequestId = document.getElementById('serviceRequestId').value;
        const comment = document.getElementById('comment').value;
        
        const ratingData = {
            service_request_id: serviceRequestId,
            rating: this.selectedRating,
            comment: comment,
            created_at: new Date().toISOString()
        };
        
        try {
            const response = await fetch('http://localhost:3001/api/ratings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(ratingData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showThankYou();
                setTimeout(() => this.hide(), 3000);
            } else {
                alert('Error submitting rating: ' + result.message);
            }
        } catch (error) {
            console.error('Rating submission error:', error);
            alert('Error submitting rating. Please try again.');
        }
    }
    
    static showThankYou() {
        const content = document.querySelector('.rating-content');
        content.innerHTML = `
            <div class="thank-you">
                <i class="fas fa-check-circle"></i>
                <h3>Thank You!</h3>
                <p>Your feedback helps us improve our service.</p>
            </div>
        `;
    }
    
    static hide() {
        const overlay = document.querySelector('.rating-overlay');
        if (overlay) {
            overlay.remove();
        }
        this.selectedRating = 0;
    }
    
    static addRatingStyles() {
        if (!document.getElementById('rating-styles')) {
            const style = document.createElement('style');
            style.id = 'rating-styles';
            style.textContent = `
                .rating-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                
                .rating-modal {
                    background: white;
                    border-radius: 15px;
                    width: 90%;
                    max-width: 500px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
                }
                
                .rating-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem;
                    border-bottom: 1px solid #ecf0f1;
                    background: linear-gradient(135deg, #f39c12, #e67e22);
                    color: white;
                    border-radius: 15px 15px 0 0;
                }
                
                .rating-header h3 {
                    margin: 0;
                }
                
                .rating-content {
                    padding: 2rem;
                    text-align: center;
                }
                
                .rating-stars {
                    margin: 2rem 0;
                }
                
                .stars-container {
                    display: flex;
                    justify-content: center;
                    gap: 10px;
                    margin-bottom: 1rem;
                }
                
                .star {
                    font-size: 2.5rem;
                    color: #ddd;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }
                
                .star:hover,
                .star.selected {
                    color: #f39c12;
                    transform: scale(1.1);
                }
                
                .rating-text {
                    font-weight: 600;
                    color: #2c3e50;
                    min-height: 1.5rem;
                }
                
                .form-group {
                    margin: 1.5rem 0;
                    text-align: left;
                }
                
                .form-group label {
                    display: block;
                    margin-bottom: 0.5rem;
                    font-weight: 600;
                    color: #2c3e50;
                }
                
                .form-group textarea {
                    width: 100%;
                    padding: 0.75rem;
                    border: 1px solid #ddd;
                    border-radius: 6px;
                    resize: vertical;
                    font-family: inherit;
                }
                
                .rating-actions {
                    display: flex;
                    justify-content: center;
                    gap: 1rem;
                    margin-top: 2rem;
                }
                
                .btn {
                    padding: 0.75rem 1.5rem;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }
                
                .btn-primary {
                    background: #3498db;
                    color: white;
                }
                
                .btn-primary:hover:not(:disabled) {
                    background: #2980b9;
                }
                
                .btn-primary:disabled {
                    background: #bdc3c7;
                    cursor: not-allowed;
                }
                
                .btn-secondary {
                    background: #95a5a6;
                    color: white;
                }
                
                .btn-secondary:hover {
                    background: #7f8c8d;
                }
                
                .btn-close {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 1.5rem;
                    cursor: pointer;
                }
                
                .thank-you {
                    padding: 2rem 0;
                }
                
                .thank-you i {
                    font-size: 4rem;
                    color: #27ae60;
                    margin-bottom: 1rem;
                }
                
                .thank-you h3 {
                    color: #2c3e50;
                    margin: 1rem 0;
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    // Static method to display ratings summary
    static async displayRatingsSummary(containerId) {
        try {
            const response = await fetch('http://localhost:3001/api/ratings');
            const data = await response.json();
            
            if (data.success) {
                this.renderRatingsSummary(containerId, data.data);
            }
        } catch (error) {
            console.error('Error loading ratings:', error);
        }
    }
    
    static renderRatingsSummary(containerId, ratings) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const avgRating = ratings.length > 0 
            ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
            : 0;
            
        const ratingCounts = [1,2,3,4,5].map(star => 
            ratings.filter(r => r.rating === star).length
        );
        
        container.innerHTML = `
            <div class="ratings-summary">
                <div class="avg-rating">
                    <div class="avg-number">${avgRating}</div>
                    <div class="avg-stars">
                        ${[1,2,3,4,5].map(star => `
                            <i class="fas fa-star ${star <= Math.round(avgRating) ? 'filled' : ''}"></i>
                        `).join('')}
                    </div>
                    <div class="total-ratings">${ratings.length} ratings</div>
                </div>
                
                <div class="rating-breakdown">
                    ${[5,4,3,2,1].map(star => `
                        <div class="rating-row">
                            <span>${star} star</span>
                            <div class="rating-bar">
                                <div class="rating-fill" style="width: ${ratings.length > 0 ? (ratingCounts[star-1] / ratings.length) * 100 : 0}%"></div>
                            </div>
                            <span>${ratingCounts[star-1]}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
}

// Initialize selectedRating
RatingSystem.selectedRating = 0;
