import { Route, Routes } from "react-router-dom";
import { PrivateHead } from "./components/SiteMetaManager";
import ManageBookingSection from "./components/ManageBookingSection";
import CheckIn from "./pages/CheckIn";
import CheckedIn from "./pages/CheckedIn";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import ChatPage from "./pages/ChatPage";
import Unsubscribe from "./pages/Unsubscribe";
import Cleaning from "./pages/Cleaning";
import Breakfast from "./pages/Breakfast";
import Stay from "./pages/Stay";
import UnderVistelsen from "./pages/UnderVistelsen";
import ShortRedirect from "./pages/ShortRedirect";
import Sup from "./pages/Sup";
import Employee from "./pages/Employee";
import CleaningPortal from "./pages/CleaningPortal";
import PresentkortTack from "./pages/PresentkortTack";
import NotFound from "./pages/NotFound";

export default function PrivateRoutes() {
  return <><PrivateHead /><Routes>
    <Route path="/checkin" element={<CheckIn />} />
    <Route path="/checka-in" element={<CheckIn />} />
    <Route path="/en/checkin" element={<CheckIn initialLang="en" />} />
    <Route path="/de/checkin" element={<CheckIn initialLang="de" />} />
    <Route path="/incheckad" element={<CheckedIn />} />
    <Route path="/en/checked-in" element={<CheckedIn initialLang="en" />} />
    <Route path="/de/eingecheckt" element={<CheckedIn initialLang="de" />} />
    <Route path="/chat" element={<ChatPage />} />
    <Route path="/unsubscribe" element={<Unsubscribe />} />
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin/*" element={<Admin />} />
    <Route path="/stad" element={<CleaningPortal />} />
    <Route path="/cleaning" element={<Cleaning />} />
    <Route path="/frukost" element={<Breakfast />} />
    <Route path="/breakfast" element={<Breakfast />} />
    <Route path="/stay/:token" element={<Stay />} />
    <Route path="/en/stay/:token" element={<Stay initialLang="en" />} />
    <Route path="/de/stay/:token" element={<Stay initialLang="de" />} />
    <Route path="/under-vistelsen" element={<UnderVistelsen />} />
    <Route path="/during-your-stay" element={<UnderVistelsen initialLang="en" />} />
    <Route path="/de/under-vistelsen" element={<UnderVistelsen initialLang="de" />} />
    <Route path="/sup" element={<Sup />} />
    <Route path="/jobb" element={<Employee />} />
    <Route path="/s/:slug" element={<ShortRedirect />} />
    <Route path="/incheckning-glamping" element={<CheckIn />} />
    <Route path="/hantera-din-bokning-nedan" element={<ManageBookingSection />} />
    <Route path="/bokniung" element={<a href="/boka">Öppna bokningen</a>} />
    <Route path="/presentkort/tack" element={<PresentkortTack />} />
    <Route path="*" element={<NotFound />} />
  </Routes></>;
}
