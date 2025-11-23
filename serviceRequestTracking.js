// frontend/js/components/serviceRequestTracking.js - NEW
<template>
  <div class="service-request-tracking">
    <h2>Track Service Request</h2>
    <input v-model="trackingCode" placeholder="Enter tracking code">
    <button @click="trackRequest">Track</button>
    
    <div v-if="requestDetails" class="tracking-details">
      <h3>Request Details</h3>
      <p><strong>Status:</strong> {{ requestDetails.status }}</p>
      <p><strong>Department:</strong> {{ requestDetails.department }}</p>
      <p><strong>Assigned To:</strong> {{ requestDetails.assignedTo }}</p>
      
      <div class="workflow-steps">
        <h4>Workflow Progress</h4>
        <div v-for="step in workflowSteps" :key="step.id" class="workflow-step">
          <span :class="['step-status', step.status]">{{ step.name }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      trackingCode: '',
      requestDetails: null,
      workflowSteps: []
    };
  },
  methods: {
    async trackRequest() {
      try {
        const response = await fetch(`/api/service-requests/track/${this.trackingCode}`);
        const data = await response.json();
        this.requestDetails = data;
        this.workflowSteps = data.workflowSteps || [];
      } catch (error) {
        console.error('Error tracking request:', error);
      }
    }
  }
};
</script>