// Material Symbols Outlined (Google, Apache-2.0). All icons are local SVG assets.
import account_balance from "../assets/ui-account_balance.svg";
import arrow_forward from "../assets/ui-arrow_forward.svg";
import badge from "../assets/ui-badge.svg";
import call from "../assets/ui-call.svg";
import check_box from "../assets/ui-check_box.svg";
import check_box_outline_blank from "../assets/ui-check_box_outline_blank.svg";
import chevron_left from "../assets/ui-chevron_left.svg";
import chevron_right from "../assets/ui-chevron_right.svg";
import close from "../assets/ui-close.svg";
import computer from "../assets/ui-computer.svg";
import description from "../assets/ui-description.svg";
import expand_more from "../assets/ui-expand_more.svg";
import fact_check from "../assets/ui-fact_check.svg";
import info from "../assets/ui-info.svg";
import language from "../assets/ui-language.svg";
import mail from "../assets/ui-mail.svg";
import map from "../assets/ui-map.svg";
import medical_services from "../assets/ui-medical_services.svg";
import menu from "../assets/ui-menu.svg";
import payments from "../assets/ui-payments.svg";
import person from "../assets/ui-person.svg";
import photo_camera from "../assets/ui-photo_camera.svg";
import radio_button_checked from "../assets/ui-radio_button_checked.svg";
import radio_button_unchecked from "../assets/ui-radio_button_unchecked.svg";
import schedule from "../assets/ui-schedule.svg";
import school from "../assets/ui-school.svg";
import smartphone from "../assets/ui-smartphone.svg";
import tune from "../assets/ui-tune.svg";
import vaccines from "../assets/ui-vaccines.svg";
import videocam from "../assets/ui-videocam.svg";
import wifi from "../assets/ui-wifi.svg";
import category from "../assets/search-category.svg";
import location_on from "../assets/search-location_on.svg";
import search from "../assets/search-search.svg";
import search_off from "../assets/search-search_off.svg";
export const materialIcons={account_balance,arrow_forward,badge,call,check_box,check_box_outline_blank,chevron_left,chevron_right,close,computer,description,expand_more,fact_check,info,language,mail,map,medical_services,menu,payments,person,photo_camera,radio_button_checked,radio_button_unchecked,schedule,school,smartphone,tune,vaccines,videocam,wifi,category,location_on,search,search_off} as const;
export type MaterialIconName=keyof typeof materialIcons;
// Quote the Vite data URL, including the SVG's encoded whitespace.
export function iconMask(name:MaterialIconName){
 const url=`url(${JSON.stringify(materialIcons[name])})`;
 return {maskImage:url,WebkitMaskImage:url};
}
