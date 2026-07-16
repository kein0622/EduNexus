import { config } from "./config";
import { apiServer } from "./api-server";
import * as mock from "./mock";
import type {
  HavrutaRoom,
  KnowledgeNode,
  Student,
  StudentDetail,
  Subject,
} from "./types";

/**
 * The single seam between the UI and where data comes from.
 *
 * While `config.simulate` is true every function resolves from `mock.ts`; once
 * the FastAPI backend is up, flipping NEXT_PUBLIC_SIMULATE=false routes the
 * same calls at the real endpoints — no page changes required.
 *
 * Paths here mirror the agreed contract in `docs/백엔드-요청사항.md`. Keep the
 * two in sync: if an endpoint moves, it moves here and nowhere else.
 *
 * SERVER ONLY (pulls in `api-server.ts` → `next/headers`).
 */

/** Endpoints not yet on any backend milestone still resolve from mock. */
async function fromMock<T>(value: T): Promise<T> {
  return value;
}

export async function getKnowledgeNodes(
  studentId: string,
  subject?: Subject,
): Promise<KnowledgeNode[]> {
  if (config.simulate) return fromMock(mock.knowledgeNodes);
  const query = subject ? `?subject=${encodeURIComponent(subject)}` : "";
  return apiServer.get<KnowledgeNode[]>(
    `/students/${encodeURIComponent(studentId)}/knowledge${query}`,
  );
}

export async function getStudents(): Promise<Student[]> {
  if (config.simulate) return fromMock(mock.students);
  return apiServer.get<Student[]>("/teacher/students");
}

export async function getStudent(id: string): Promise<Student | undefined> {
  if (config.simulate) return fromMock(mock.getStudent(id));
  // GET /students/{id} returns StudentDetail + the base Student fields
  return apiServer.get<Student>(`/students/${encodeURIComponent(id)}`);
}

export async function getStudentDetail(
  id: string,
): Promise<StudentDetail | undefined> {
  if (config.simulate) return fromMock(mock.getStudentDetail(id));
  return apiServer.get<StudentDetail>(`/students/${encodeURIComponent(id)}`);
}

export async function getHavrutaRooms(): Promise<HavrutaRoom[]> {
  if (config.simulate) return fromMock(mock.havrutaRooms);
  return apiServer.get<HavrutaRoom[]>("/havruta/rooms");
}

export async function getHavrutaRoom(
  id: string,
): Promise<HavrutaRoom | undefined> {
  if (config.simulate) return fromMock(mock.getRoom(id));
  return apiServer.get<HavrutaRoom>(`/havruta/rooms/${encodeURIComponent(id)}`);
}
