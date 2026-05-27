public with sharing class DeploymentDemoController {
    @AuraEnabled(cacheable=true)
    public static String getStatus(String environmentName) {
        if (String.isBlank(environmentName)) {
            return 'unknown';
        }

        return 'ready for ' + environmentName.trim().toLowerCase();
    }

    @AuraEnabled(cacheable=true)
    public static List<String> getSupportedEnvironments() {
        return new List<String>{ 'dev', 'uat', 'prod' };
    }
}
