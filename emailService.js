// backend/services/emailService.js
import nodemailer from 'nodemailer';

class EmailService {
    static transporter = null;

    static initializeTransporter() {
        if (!this.transporter) {
            this.transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });
        }
        return this.transporter;
    }

    static async sendWorkflowAssignmentEmail(userEmail, step, serviceRequestId) {
        try {
            const transporter = this.initializeTransporter();
            
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: userEmail,
                subject: `New Task Assigned: ${step.name}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #333;">New Task Assignment</h2>
                        <p>You have been assigned a new task in the workflow system.</p>
                        <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p><strong>Task:</strong> ${step.name}</p>
                            <p><strong>Service Request ID:</strong> ${serviceRequestId}</p>
                        </div>
                        <p>Please log in to the system to view and complete this task.</p>
                    </div>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log(`✅ Email sent for workflow assignment: ${serviceRequestId} to ${userEmail}`);
            return true;
        } catch (error) {
            console.error('❌ Error sending workflow assignment email:', error.message);
            return false;
        }
    }

    static async sendCompletionEmail(customerEmail, serviceRequestId) {
        try {
            const transporter = this.initializeTransporter();
            
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: customerEmail,
                subject: `Service Request Completed - #${serviceRequestId}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #28a745;">Service Request Completed</h2>
                        <p>Your service request has been successfully completed.</p>
                        <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p><strong>Service Request ID:</strong> ${serviceRequestId}</p>
                            <p><strong>Status:</strong> Completed</p>
                        </div>
                        <p>Thank you for choosing our services!</p>
                    </div>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log(`✅ Completion email sent for service request: ${serviceRequestId}`);
            return true;
        } catch (error) {
            console.error('❌ Error sending completion email:', error.message);
            return false;
        }
    }

    static async sendApprovalRequestEmail(approverEmail, approval) {
        try {
            const transporter = this.initializeTransporter();
            
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: approverEmail,
                subject: `Approval Required - Service Request #${approval.service_request_id}`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #ffc107;">Approval Required</h2>
                        <p>Your approval is required for a service request.</p>
                        <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p><strong>Service Request ID:</strong> ${approval.service_request_id}</p>
                            <p><strong>Approval Type:</strong> ${approval.approvalType}</p>
                            <p><strong>Priority:</strong> ${approval.priority || 'Normal'}</p>
                        </div>
                        <p>Please log in to the system to review and approve this request.</p>
                    </div>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log(`✅ Approval request email sent to: ${approverEmail}`);
            return true;
        } catch (error) {
            console.error('❌ Error sending approval request email:', error.message);
            return false;
        }
    }

    static async sendUsageAlertEmail(customerEmail, usageData) {
        try {
            const transporter = this.initializeTransporter();
            
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: customerEmail,
                subject: 'Usage Limit Exceeded',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #dc3545;">Usage Limit Alert</h2>
                        <p>Your usage has exceeded the allocated limits.</p>
                        <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p><strong>Current Usage:</strong> ${usageData.totalUsage}</p>
                            <p><strong>Allowed Limit:</strong> ${usageData.allowedLimit || 'Not specified'}</p>
                            <p><strong>Excess Amount:</strong> ${usageData.excessAmount || 'N/A'}</p>
                        </div>
                        <p>Please take appropriate action or contact support if you need to increase your limits.</p>
                    </div>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log(`✅ Usage alert email sent to: ${customerEmail}`);
            return true;
        } catch (error) {
            console.error('❌ Error sending usage alert email:', error.message);
            return false;
        }
    }

    static async sendRatingRequestEmail(customerEmail, serviceRequestId) {
        try {
            const transporter = this.initializeTransporter();
            
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: customerEmail,
                subject: 'Rate Your Service Experience',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #6f42c1;">Rate Your Service</h2>
                        <p>We value your feedback! Please take a moment to rate your recent service experience.</p>
                        <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <p><strong>Service Request ID:</strong> ${serviceRequestId}</p>
                        </div>
                        <p>Your feedback helps us improve our services.</p>
                    </div>
                `
            };

            await transporter.sendMail(mailOptions);
            console.log(`✅ Rating request email sent for service request: ${serviceRequestId}`);
            return true;
        } catch (error) {
            console.error('❌ Error sending rating request email:', error.message);
            return false;
        }
    }

    static async testEmailConnection() {
        try {
            const transporter = this.initializeTransporter();
            await transporter.verify();
            console.log('✅ Email server connection verified');
            return true;
        } catch (error) {
            console.error('❌ Email server connection failed:', error.message);
            return false;
        }
    }
}

export default EmailService;