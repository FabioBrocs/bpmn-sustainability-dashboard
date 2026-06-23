export const MOCK_XML = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:camunda="http://camunda.org/schema/1.0/bpmn" xmlns:sust="http://sustainability" id="Definitions_1" targetNamespace="http://bpmn.io/schema/bpmn" exporter="Camunda Modeler" exporterVersion="5.46.1">
  <bpmn:process id="EcoCampusEnergyManagement" name="Eco-Campus Energy Management" isExecutable="true" camunda:historyTimeToLive="2">
    
    <bpmn:startEvent id="StartTimer" name="Cycle Start">
      <bpmn:timerEventDefinition id="TimerEventDefinition_1">
        <bpmn:timeCycle xsi:type="bpmn:tFormalExpression">R/PT5M</bpmn:timeCycle>
      </bpmn:timerEventDefinition>
    </bpmn:startEvent>
    <bpmn:sequenceFlow id="Flow_Start" sourceRef="StartTimer" targetRef="SplitZones" />
    
    <bpmn:parallelGateway id="SplitZones" name="Split Zones" />
    <bpmn:sequenceFlow id="Flow_To_ZoneA" sourceRef="SplitZones" targetRef="ReadSensorsA" />
    <bpmn:sequenceFlow id="Flow_To_ZoneB" sourceRef="SplitZones" targetRef="ReadSensorsB" />

    <bpmn:serviceTask id="ReadSensorsA" name="Read Sensors (Zone A)" camunda:delegateExpression="\${sustainabilitySensorReader}">
      <bpmn:extensionElements>
        <sust:sustainabilityData>
          <sust:indicator name="temperature" type="raw" valueCategory="improving_comfort" dimensions="Environmental, Technical">
            <sust:measurement unit="°C" dataSource="temp_A" />
          </sust:indicator>
          <sust:indicator name="humidity" type="raw" valueCategory="improving_comfort" dimensions="Environmental, Social">
            <sust:measurement unit="%" dataSource="hum_A" />
          </sust:indicator>
          <sust:indicator name="light_level" type="raw" valueCategory="resource_conservation" dimensions="Environmental, Economic, Technical">
            <sust:measurement unit="lux" dataSource="light_A" />
          </sust:indicator>
        </sust:sustainabilityData>
      </bpmn:extensionElements>
      <bpmn:incoming>Flow_To_ZoneA</bpmn:incoming>
      <bpmn:outgoing>Flow_Read_To_CalcA</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:sequenceFlow id="Flow_Read_To_CalcA" sourceRef="ReadSensorsA" targetRef="CalcComfortA" />

    <bpmn:serviceTask id="CalcComfortA" name="Calculate Comfort (Zone A)" camunda:delegateExpression="\${sustainabilitySensorReader}">
      <bpmn:extensionElements>
        <sust:sustainabilityData>
          <sust:indicator name="thermal_sensation" type="calculated" valueCategory="improving_comfort" dimensions="Individual, Social" formulaId="hot_climate" formula="-8.784694 + 1.61139411 * T + 2.33854883 * H - 0.14611605 * T * H - 0.012308094 * (T^2) - 0.016424827 * (H^2) + 0.002211732 * (T^2) * H + 0.00072546 * T * (H^2) - 0.000003582 * (T^2) * (H^2)">
            <sust:measurement dataSource="temp_A" variable="T" />
            <sust:measurement dataSource="hum_A" variable="H" />
          </sust:indicator>
          <sust:indicator name="temperature_comfort" type="calculated" valueCategory="improving_comfort" dimensions="Individual, Social" formulaId="comfort_index" formula="T &lt; 20 ? 1 : (T &gt; 25 ? 3 : 2)">
            <sust:measurement dataSource="temp_A" variable="T" />
          </sust:indicator>
        </sust:sustainabilityData>
      </bpmn:extensionElements>
      <bpmn:incoming>Flow_Read_To_CalcA</bpmn:incoming>
      <bpmn:outgoing>Flow_Calc_To_ActA</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:sequenceFlow id="Flow_Calc_To_ActA" sourceRef="CalcComfortA" targetRef="RegulateEnergyA" />

    <bpmn:serviceTask id="RegulateEnergyA" name="Regulate Energy (Zone A)" camunda:delegateExpression="\${sustainabilityActuator}">
      <bpmn:extensionElements>
        <camunda:inputOutput>
          <camunda:inputParameter name="deviceId">System_A</camunda:inputParameter>
          <camunda:inputParameter name="temperatureVariableName">temp_A</camunda:inputParameter>
          <camunda:inputParameter name="optimalTempMin">22.0</camunda:inputParameter>
          <camunda:inputParameter name="optimalTempMax">26.0</camunda:inputParameter>
        </camunda:inputOutput>
        <sust:sustainabilityData>
          <sust:indicator name="energy_usage" type="raw" valueCategory="resource_conservation" dimensions="Environmental, Economic, Technical">
            <sust:measurement unit="kWh" dataSource="energy_A" />
          </sust:indicator>
          <sust:indicator name="carbon_footprint" type="raw" valueCategory="resource_conservation" dimensions="Environmental, Economic">
            <sust:measurement unit="kgCO2e" dataSource="carbon_A" />
          </sust:indicator>
        </sust:sustainabilityData>
      </bpmn:extensionElements>
      <bpmn:incoming>Flow_Calc_To_ActA</bpmn:incoming>
      <bpmn:outgoing>Flow_ActA_To_Sync</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:serviceTask id="ReadSensorsB" name="Read Sensors (Zone B)" camunda:delegateExpression="\${sustainabilitySensorReader}">
      <bpmn:extensionElements>
        <sust:sustainabilityData>
          <sust:indicator name="temperature" type="raw" valueCategory="improving_comfort" dimensions="Environmental, Technical">
            <sust:measurement unit="°C" dataSource="temp_B" />
          </sust:indicator>
          <sust:indicator name="humidity" type="raw" valueCategory="improving_comfort" dimensions="Environmental, Social">
            <sust:measurement unit="%" dataSource="hum_B" />
          </sust:indicator>
          <sust:indicator name="light_level" type="raw" valueCategory="resource_conservation" dimensions="Environmental, Economic, Technical">
            <sust:measurement unit="lux" dataSource="light_B" />
          </sust:indicator>
        </sust:sustainabilityData>
      </bpmn:extensionElements>
      <bpmn:incoming>Flow_To_ZoneB</bpmn:incoming>
      <bpmn:outgoing>Flow_Read_To_CalcB</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:sequenceFlow id="Flow_Read_To_CalcB" sourceRef="ReadSensorsB" targetRef="CalcComfortB" />

    <bpmn:serviceTask id="CalcComfortB" name="Calculate Comfort (Zone B)" camunda:delegateExpression="\${sustainabilitySensorReader}">
      <bpmn:extensionElements>
        <sust:sustainabilityData>
          <sust:indicator name="thermal_sensation" type="calculated" valueCategory="improving_comfort" dimensions="Individual, Social" formulaId="hot_climate" formula="-8.784694 + 1.61139411 * T + 2.33854883 * H - 0.14611605 * T * H - 0.012308094 * (T^2) - 0.016424827 * (H^2) + 0.002211732 * (T^2) * H + 0.00072546 * T * (H^2) - 0.000003582 * (T^2) * (H^2)">
            <sust:measurement dataSource="temp_B" variable="T" />
            <sust:measurement dataSource="hum_B" variable="H" />
          </sust:indicator>
          <sust:indicator name="temperature_comfort" type="calculated" valueCategory="improving_comfort" dimensions="Individual, Social" formulaId="comfort_index" formula="T &lt; 20 ? 1 : (T &gt; 25 ? 3 : 2)">
            <sust:measurement dataSource="temp_B" variable="T" />
          </sust:indicator>
        </sust:sustainabilityData>
      </bpmn:extensionElements>
      <bpmn:incoming>Flow_Read_To_CalcB</bpmn:incoming>
      <bpmn:outgoing>Flow_Calc_To_ActB</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:sequenceFlow id="Flow_Calc_To_ActB" sourceRef="CalcComfortB" targetRef="RegulateEnergyB" />

    <bpmn:serviceTask id="RegulateEnergyB" name="Regulate Energy (Zone B)" camunda:delegateExpression="\${sustainabilityActuator}">
      <bpmn:extensionElements>
        <camunda:inputOutput>
          <camunda:inputParameter name="deviceId">System_B</camunda:inputParameter>
          <camunda:inputParameter name="temperatureVariableName">temp_B</camunda:inputParameter>
          <camunda:inputParameter name="optimalTempMin">22.0</camunda:inputParameter>
          <camunda:inputParameter name="optimalTempMax">26.0</camunda:inputParameter>
        </camunda:inputOutput>
        <sust:sustainabilityData>
          <sust:indicator name="energy_usage" type="raw" valueCategory="resource_conservation" dimensions="Environmental, Economic, Technical">
            <sust:measurement unit="kWh" dataSource="energy_B" />
          </sust:indicator>
          <sust:indicator name="carbon_footprint" type="raw" valueCategory="resource_conservation" dimensions="Environmental, Economic">
            <sust:measurement unit="kgCO2e" dataSource="carbon_B" />
          </sust:indicator>
        </sust:sustainabilityData>
      </bpmn:extensionElements>
      <bpmn:incoming>Flow_Calc_To_ActB</bpmn:incoming>
      <bpmn:outgoing>Flow_ActB_To_Sync</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:sequenceFlow id="Flow_ActA_To_Sync" sourceRef="RegulateEnergyA" targetRef="SyncZones" />
    <bpmn:sequenceFlow id="Flow_ActB_To_Sync" sourceRef="RegulateEnergyB" targetRef="SyncZones" />
    
    <bpmn:parallelGateway id="SyncZones" name="Sync Zones" />
    <bpmn:sequenceFlow id="Flow_Sync_To_End" sourceRef="SyncZones" targetRef="EndEvent" />
    
    <bpmn:endEvent id="EndEvent" name="End Cycle">
      <bpmn:incoming>Flow_Sync_To_End</bpmn:incoming>
    </bpmn:endEvent>

  </bpmn:process>

  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="EcoCampusEnergyManagement">
      <bpmndi:BPMNShape id="StartTimer_di" bpmnElement="StartTimer">
        <dc:Bounds x="100" y="232" width="36" height="36" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="SplitZones_di" bpmnElement="SplitZones">
        <dc:Bounds x="200" y="225" width="50" height="50" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="ReadSensorsA_di" bpmnElement="ReadSensorsA">
        <dc:Bounds x="300" y="100" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="CalcComfortA_di" bpmnElement="CalcComfortA">
        <dc:Bounds x="450" y="100" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="RegulateEnergyA_di" bpmnElement="RegulateEnergyA">
        <dc:Bounds x="600" y="100" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="ReadSensorsB_di" bpmnElement="ReadSensorsB">
        <dc:Bounds x="300" y="320" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="CalcComfortB_di" bpmnElement="CalcComfortB">
        <dc:Bounds x="450" y="320" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="RegulateEnergyB_di" bpmnElement="RegulateEnergyB">
        <dc:Bounds x="600" y="320" width="100" height="80" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="SyncZones_di" bpmnElement="SyncZones">
        <dc:Bounds x="750" y="225" width="50" height="50" />
      </bpmndi:BPMNShape>
      <bpmndi:BPMNShape id="EndEvent_di" bpmnElement="EndEvent">
        <dc:Bounds x="850" y="232" width="36" height="36" />
      </bpmndi:BPMNShape>

      <bpmndi:BPMNEdge id="Flow_Start_di" bpmnElement="Flow_Start">
        <di:waypoint x="136" y="250" />
        <di:waypoint x="200" y="250" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_To_ZoneA_di" bpmnElement="Flow_To_ZoneA">
        <di:waypoint x="225" y="225" />
        <di:waypoint x="225" y="140" />
        <di:waypoint x="300" y="140" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_To_ZoneB_di" bpmnElement="Flow_To_ZoneB">
        <di:waypoint x="225" y="275" />
        <di:waypoint x="225" y="360" />
        <di:waypoint x="300" y="360" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_Read_To_CalcA_di" bpmnElement="Flow_Read_To_CalcA">
        <di:waypoint x="400" y="140" />
        <di:waypoint x="450" y="140" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_Calc_To_ActA_di" bpmnElement="Flow_Calc_To_ActA">
        <di:waypoint x="550" y="140" />
        <di:waypoint x="600" y="140" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_Read_To_CalcB_di" bpmnElement="Flow_Read_To_CalcB">
        <di:waypoint x="400" y="360" />
        <di:waypoint x="450" y="360" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_Calc_To_ActB_di" bpmnElement="Flow_Calc_To_ActB">
        <di:waypoint x="550" y="360" />
        <di:waypoint x="600" y="360" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_ActA_To_Sync_di" bpmnElement="Flow_ActA_To_Sync">
        <di:waypoint x="700" y="140" />
        <di:waypoint x="775" y="140" />
        <di:waypoint x="775" y="225" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_ActB_To_Sync_di" bpmnElement="Flow_ActB_To_Sync">
        <di:waypoint x="700" y="360" />
        <di:waypoint x="775" y="360" />
        <di:waypoint x="775" y="275" />
      </bpmndi:BPMNEdge>
      <bpmndi:BPMNEdge id="Flow_Sync_To_End_di" bpmnElement="Flow_Sync_To_End">
        <di:waypoint x="800" y="250" />
        <di:waypoint x="850" y="250" />
      </bpmndi:BPMNEdge>
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`;

export const MOCK_STATS = {
  labels: [
    "2026-06-21T08:00:00Z", "2026-06-21T08:05:00Z", "2026-06-21T08:10:00Z", 
    "2026-06-21T08:15:00Z", "2026-06-21T08:20:00Z", "2026-06-21T08:25:00Z", 
    "2026-06-21T08:30:00Z"
  ],  
  trends: {
    "temp_A": [21.5, 22.0, 23.2, 24.5, 25.1, 25.8, 24.5],
    "hum_A": [45.2, 46.5, 48.0, 50.1, 52.3, 53.0, 51.5],
    "light_A": [400, 450, 500, 600, 750, 800, 780],
    "thermal_sensation_A": [21.8, 22.4, 23.5, 24.9, 25.6, 26.3, 25.0],
    "temperature_comfort_A": [2, 2, 2, 2, 3, 3, 2],
    "energy_A": [12.5, 12.8, 13.0, 14.5, 16.0, 15.5, 13.2],
    "carbon_A": [5.0, 5.1, 5.2, 5.8, 6.4, 6.2, 5.3],

    "temp_B": [18.5, 19.0, 19.5, 20.2, 21.0, 21.5, 21.8],
    "hum_B": [35.0, 36.5, 38.0, 40.1, 42.3, 43.0, 41.5],
    "light_B": [200, 250, 300, 350, 450, 500, 480],
    "thermal_sensation_B": [18.0, 18.5, 19.0, 19.8, 20.5, 21.1, 21.4],
    "temperature_comfort_B": [1, 1, 1, 2, 2, 2, 2],
    "energy_B": [8.5, 8.8, 9.0, 10.5, 11.0, 10.5, 9.2],
    "carbon_B": [3.4, 3.5, 3.6, 4.2, 4.4, 4.2, 3.7]
  },
  task_variables: {
    "ReadSensorsA": ["temp_A", "hum_A", "light_A"],
    "CalcComfortA": ["thermal_sensation_A", "temperature_comfort_A"],
    "RegulateEnergyA": ["energy_A", "carbon_A"],
    "ReadSensorsB": ["temp_B", "hum_B", "light_B"],
    "CalcComfortB": ["thermal_sensation_B", "temperature_comfort_B"],
    "RegulateEnergyB": ["energy_B", "carbon_B"]
  },
  total_executions: 245
};