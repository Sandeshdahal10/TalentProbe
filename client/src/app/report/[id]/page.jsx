import ProtectedRoute from "../../../components/ProtectedRoute";
import InterviewReport from "../../../views/InterviewReport";

export default function Page() {
  return (
    <ProtectedRoute>
      <InterviewReport />
    </ProtectedRoute>
  );
}
