sap.ui.define([], () => {
    "use strict";
    return {
        enableTask(oKey) {
            /** disable dropdown values for 'Tasks' that are not relevant for Finance dashboard */
            if (oKey) {
                if (oKey == "02" || oKey == "03" || oKey == "06" || oKey == "07") {
                    return false;
                }
            }
        },
        disableGroup(oKey) {
            /** disable dropdown values for 'Group' that are not relevant for Finance dashboard*/
            if (oKey) {
                if (oKey == 'ORCV97' || oKey == 'ORCMO' || oKey == 'ORCRDP' || oKey == 'ORCVCK' || oKey == 'TPL') {
                    return false;
                }

            }
        },
        getUrl: function (sCrn, sAttachmentNo) {
            return window.location.origin + "/sap/opu/odata/sap/ZFI_CASHRECEIPT_RP_SRV/AttachmentsSet(Crn='" + sCrn + "',AttachmentNo='" + sAttachmentNo + "')/$value";
        }
    };
});