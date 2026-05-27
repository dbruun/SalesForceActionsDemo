@IsTest
private class DeploymentDemoControllerTest {
    @IsTest
    static void returnsStatusForEnvironment() {
        System.assertEquals('ready for dev', DeploymentDemoController.getStatus('dev'));
        System.assertEquals('unknown', DeploymentDemoController.getStatus(null));
        System.assertEquals(3, DeploymentDemoController.getSupportedEnvironments().size());
    }
}
