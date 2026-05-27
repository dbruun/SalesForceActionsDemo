import { LightningElement, track } from 'lwc';
import getStatus from '@salesforce/apex/DeploymentDemoController.getStatus';
import getSupportedEnvironments from '@salesforce/apex/DeploymentDemoController.getSupportedEnvironments';

export default class DeploymentDemo extends LightningElement {
    @track selectedEnvironment = 'dev';
    @track statusMessage = 'ready for dev';
    @track deploymentMode = 'validation';
    environmentOptions = [];

    connectedCallback() {
        getSupportedEnvironments()
            .then((items) => {
                this.environmentOptions = items.map((item) => ({ label: item.toUpperCase(), value: item }));
            })
            .catch(() => {
                this.environmentOptions = [
                    { label: 'DEV', value: 'dev' },
                    { label: 'UAT', value: 'uat' },
                    { label: 'PROD', value: 'prod' }
                ];
            });
    }

    handleEnvironmentChange(event) {
        this.selectedEnvironment = event.detail.value;
        this.deploymentMode = this.selectedEnvironment === 'prod' ? 'approved production promotion' : 'pipeline validation';

        getStatus({ environmentName: this.selectedEnvironment })
            .then((result) => {
                this.statusMessage = result;
            })
            .catch(() => {
                this.statusMessage = 'unable to load status';
            });
    }
}
