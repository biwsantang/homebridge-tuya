const BaseAccessory = require("./BaseAccessory");

class BSEGarageDoorAccessory extends BaseAccessory {
    static getCategory(Categories) {
        return Categories.GARAGE_DOOR_OPENER;
    }

    constructor(...props) {
        super(...props)
    }

    _registerPlatformAccessory() {
        const { Service } = this.hap;

        this.accessory.addService(Service.GarageDoorOpener, this.device.context.name);

        super._registerPlatformAccessory();
    }

    _registerPlatformAccessory(dps) {
        const { Service, Characteristic } = this.hap
        const service = this.accessory.getService(Service.GarageDoorOpener);
        this._checkServiceName(service, this.device.context.name);
        this.log.debug("")
        this.dpOpenAction = this._getCustomDP(this.device.context.dpOpenAction) || '101';
        this.dpCloseAction = this._getCustomDP(this.device.context.dpCloseAction) || '101';
        this.dpStatus = this._getCustomDP(this.device.context.dpStatus) || '102';

        this.currentOpen = Characteristic.CurrentDoorState.OPEN;
        this.currentOpening = Characteristic.CurrentDoorState.OPENING;
        this.currentClosing = Characteristic.CurrentDoorState.CLOSING;
        this.currentClosed = Characteristic.CurrentDoorState.CLOSED;
        this.currentStopped = Characteristic.CurrentDoorState.STOPPED;
        this.targetOpen = Characteristic.TargetDoorState.OPEN;
        this.targetClosed = Characteristic.TargetDoorState.CLOSED;

        const characteristicTargetDoorState = service.getCharacteristic(Characteristic.TargetDoorState)
            .updateValue(this._getTargetDoorState(dps[this.dpStatus]))
            .on('get', this.getTargetDoorState.bind(this))
            .on('set', this.setTargetDoorState.bind(this));

        const characteristicCurrentDoorState = service.getCharacteristic(Characteristic.CurrentDoorState)
            .updateValue(this._getCurrentDoorState(dps[this.dpStatus]))
            .on('get', this.getCurrentDoorState.bind(this));

        this.device.on('change', changes => {
            if (changes.hasOwnProperty(this.dpOpenAction)) {
                this.log.debug('Garage Door saw openAction change to ' + changes[this.dpOpenAction]);
                switch(changes[this.dpOpenAction]) {
                    case 'open':
                        this.assumedState = 'OPEN';
                        characteristicCurrentDoorState.updateValue(this.targetOpen)
                }
            } elseif (changes.hasOwnProperty(this.dpCloseAction)) {
                this.log.debug('Garage Door saw openAction change to ' + changes[this.dpOpenAction]);
                switch(changes[this.dpOpenAction]) {
                    case 'open':
                        this.assumedState = 'CLOSED';
                        characteristicCurrentDoorState.updateValue(this.targetClosed)
                } 
            }
        })
    }

}